import type { LevelPlan } from './levelPlan';
import type { Vec2 } from './math/geometry';
import type { GamePhase, GameSpeed, GameState, WaveStatus } from './state';
import { getTowerStats } from './systems/towerSystem';
import { countRemainingEnemies } from './systems/waveSystem';
import type { TargetingPolicy } from './targeting';

export interface EnemySnapshot {
  readonly id: string;
  readonly definitionId: string;
  readonly position: Vec2;
  readonly healthFraction: number;
  readonly isSlowed: boolean;
}

export interface TowerSnapshot {
  readonly id: string;
  readonly definitionId: string;
  readonly padId: string;
  readonly position: Vec2;
  readonly level: number;
  readonly damage: number;
  readonly range: number;
  readonly cooldownSeconds: number;
  readonly targeting: TargetingPolicy;
}

export interface ProjectileSnapshot {
  readonly id: string;
  readonly towerDefinitionId: string;
  readonly position: Vec2;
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
  readonly towers: readonly TowerSnapshot[];
  readonly enemies: readonly EnemySnapshot[];
  readonly projectiles: readonly ProjectileSnapshot[];
}

export function createTowerSnapshots(state: GameState, plan: LevelPlan): TowerSnapshot[] {
  return Array.from(state.towers.values(), (tower) => {
    const { tier } = getTowerStats(tower, plan);
    return {
      id: tower.id,
      definitionId: tower.definitionId,
      padId: tower.padId,
      position: tower.position,
      level: tower.tierIndex + 1,
      damage: tier.damage,
      range: tier.range,
      cooldownSeconds: tier.cooldownSeconds,
      targeting: tower.targeting,
    };
  });
}

/** Copies what the UI needs, so it never holds live engine state. */
export function createSnapshot(
  state: GameState,
  plan: LevelPlan,
  towers: readonly TowerSnapshot[],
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
    towers,
    enemies: Array.from(state.enemies.values(), (enemy) => ({
      id: enemy.id,
      definitionId: enemy.definitionId,
      position: enemy.position,
      healthFraction: enemy.health / enemy.maxHealth,
      isSlowed: enemy.slow !== null,
    })),
    projectiles: Array.from(state.projectiles.values(), (projectile) => ({
      id: projectile.id,
      towerDefinitionId: projectile.towerDefinitionId,
      position: projectile.position,
    })),
  };
}
