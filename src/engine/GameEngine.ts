import type { LevelDefinition } from '@/content/schemas/level';

import type { GameCommand, GameplayCommand } from './commands';
import type { GameEvent } from './events';
import { createLevelPlan, type EngineContent, type LevelPlan } from './levelPlan';
import {
  createSnapshot,
  createTowerSnapshots,
  type GameSnapshot,
  type TowerSnapshot,
} from './snapshot';
import { isOver, type GameSpeed, type GameState } from './state';
import { buildTower } from './systems/buildSystem';
import { resolveDeaths } from './systems/damageSystem';
import { moveEnemies, resolveEscapes } from './systems/movementSystem';
import { resolveOutcome } from './systems/outcomeSystem';
import { updateProjectiles } from './systems/projectileSystem';
import { setTargeting, updateTowers } from './systems/towerSystem';
import { startWave, updateWaves } from './systems/waveSystem';

export class GameEngine {
  private readonly plan: LevelPlan;
  private readonly state: GameState;
  private commands: GameplayCommand[] = [];
  private events: GameEvent[] = [];
  /** Rebuilt only when a command runs, so the UI can compare it by reference. */
  private towerSnapshots: readonly TowerSnapshot[] = [];
  private paused = false;
  private currentSpeed: GameSpeed = 1;

  constructor(level: LevelDefinition, content: EngineContent) {
    this.plan = createLevelPlan(level, content);
    this.state = {
      phase: 'ready',
      elapsedSeconds: 0,
      gold: this.plan.startingGold,
      lives: this.plan.startingLives,
      wave: {
        status: 'waiting',
        index: 0,
        countdownSeconds: 0,
        elapsedSeconds: 0,
        spawnedCount: 0,
      },
      enemies: new Map(),
      towers: new Map(),
      projectiles: new Map(),
      nextEnemyNumber: 1,
      nextTowerNumber: 1,
      nextProjectileNumber: 1,
    };
  }

  get speed(): GameSpeed {
    return this.currentSpeed;
  }

  get isRunning(): boolean {
    return !this.paused && !isOver(this.state);
  }

  /** Returns false when the command is not allowed right now. */
  dispatch(command: GameCommand): boolean {
    if (isOver(this.state)) return false;
    switch (command.type) {
      case 'PAUSE':
        this.paused = true;
        return true;
      case 'RESUME':
        this.paused = false;
        return true;
      case 'SET_SPEED':
        this.currentSpeed = command.speed;
        return true;
      default:
        if (this.paused) return false;
        this.commands.push(command);
        return true;
    }
  }

  /** Advances one fixed simulation step. The system order is part of the engine spec. */
  tick(deltaSeconds: number): void {
    if (!this.isRunning) return;
    const emit = (event: GameEvent) => this.events.push(event);

    this.applyCommands(emit);
    if (this.state.phase === 'playing') this.state.elapsedSeconds += deltaSeconds;
    updateWaves(this.state, this.plan, deltaSeconds, emit);
    moveEnemies(this.state, this.plan, deltaSeconds);
    updateTowers(this.state, this.plan, deltaSeconds, emit);
    updateProjectiles(this.state, deltaSeconds, emit);
    resolveDeaths(this.state, emit);
    resolveEscapes(this.state, emit);
    resolveOutcome(this.state, this.plan, emit);
  }

  /** Returns events since the last call and clears them. */
  drainEvents(): GameEvent[] {
    const drained = this.events;
    this.events = [];
    return drained;
  }

  getSnapshot(): GameSnapshot {
    return createSnapshot(
      this.state,
      this.plan,
      this.towerSnapshots,
      this.paused,
      this.currentSpeed,
    );
  }

  private applyCommands(emit: (event: GameEvent) => void): void {
    if (this.commands.length === 0) return;
    const queued = this.commands;
    this.commands = [];
    for (const command of queued) {
      switch (command.type) {
        case 'START_WAVE':
          startWave(this.state, this.plan, emit);
          break;
        case 'BUILD_TOWER':
          buildTower(this.state, this.plan, command.padId, command.towerDefinitionId, emit);
          break;
        case 'SET_TOWER_TARGETING':
          setTargeting(this.state, command.towerId, command.targeting);
          break;
      }
    }
    this.towerSnapshots = createTowerSnapshots(this.state, this.plan);
  }
}
