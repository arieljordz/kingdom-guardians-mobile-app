import type { LevelPlan } from './levelPlan';
import type { Vec2 } from './math/geometry';
import type { GamePhase, GameSpeed, GameState, WaveStatus } from './state';
import { countRemainingEnemies } from './systems/waveSystem';

export interface EnemySnapshot {
  readonly id: string;
  readonly definitionId: string;
  readonly position: Vec2;
  readonly healthFraction: number;
}

export interface GameSnapshot {
  readonly phase: GamePhase;
  readonly isPaused: boolean;
  readonly speed: GameSpeed;
  readonly elapsedSeconds: number;
  readonly gold: number;
  readonly lives: number;
  readonly waveStatus: WaveStatus;
  /** 1-based number of the current or upcoming wave. */
  readonly waveNumber: number;
  readonly totalWaves: number;
  readonly countdownSeconds: number;
  readonly enemiesRemaining: number;
  readonly enemies: readonly EnemySnapshot[];
}

/** Copies what the UI needs, so it never holds live engine state. */
export function createSnapshot(
  state: GameState,
  plan: LevelPlan,
  isPaused: boolean,
  speed: GameSpeed,
): GameSnapshot {
  return {
    phase: state.phase,
    isPaused,
    speed,
    elapsedSeconds: state.elapsedSeconds,
    gold: state.gold,
    lives: state.lives,
    waveStatus: state.wave.status,
    waveNumber: state.wave.index + 1,
    totalWaves: plan.waves.length,
    countdownSeconds: state.wave.countdownSeconds,
    enemiesRemaining: countRemainingEnemies(state, plan),
    enemies: Array.from(state.enemies.values(), (enemy) => ({
      id: enemy.id,
      definitionId: enemy.definitionId,
      position: enemy.position,
      healthFraction: enemy.health / enemy.maxHealth,
    })),
  };
}
