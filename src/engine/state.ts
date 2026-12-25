import type { Vec2 } from './math/geometry';

export type GamePhase = 'ready' | 'playing' | 'victory' | 'defeat';
export type GameSpeed = 1 | 2;

/** `waiting`: the player has not started wave 1. `finished`: every wave is complete. */
export type WaveStatus = 'waiting' | 'countdown' | 'active' | 'finished';

export interface EnemyState {
  readonly id: string;
  readonly definitionId: string;
  readonly pathId: string;
  readonly speed: number;
  readonly leakDamage: number;
  readonly maxHealth: number;
  health: number;
  /** Index of the waypoint the enemy is walking towards. */
  waypointIndex: number;
  distanceTravelled: number;
  position: Vec2;
}

export interface WaveState {
  status: WaveStatus;
  /** Index of the current wave, or of the next one while waiting or counting down. */
  index: number;
  countdownSeconds: number;
  elapsedSeconds: number;
  spawnedCount: number;
}

export interface GameState {
  phase: GamePhase;
  elapsedSeconds: number;
  gold: number;
  lives: number;
  wave: WaveState;
  readonly enemies: Map<string, EnemyState>;
  nextEnemyNumber: number;
}

export function isOver(state: GameState): boolean {
  return state.phase === 'victory' || state.phase === 'defeat';
}
