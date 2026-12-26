import type { DamageType, MovementClass } from '@/content/schemas/common';
import type { EnemyDefinition } from '@/content/schemas/enemy';

import type { Vec2 } from './math/geometry';
import type { TargetingPolicy } from './targeting';

export type GamePhase = 'ready' | 'playing' | 'victory' | 'defeat';
export type GameSpeed = 1 | 2;

/** `waiting`: the player has not started wave 1. `finished`: every wave is complete. */
export type WaveStatus = 'waiting' | 'countdown' | 'active' | 'finished';

export interface SlowEffect {
  readonly fraction: number;
  readonly durationSeconds: number;
}

export interface EnemyState {
  readonly id: string;
  readonly definitionId: string;
  readonly pathId: string;
  readonly routeLength: number;
  readonly movementClass: MovementClass;
  readonly resistances: EnemyDefinition['resistances'];
  readonly isBoss: boolean;
  readonly contactAttack: EnemyDefinition['contactAttack'];
  readonly speed: number;
  readonly leakDamage: number;
  readonly goldReward: number;
  readonly maxHealth: number;
  health: number;
  /** Index of the waypoint the enemy is walking towards. */
  waypointIndex: number;
  distanceTravelled: number;
  position: Vec2;
  slow: { fraction: number; remainingSeconds: number } | null;
  /** While above zero, the enemy cannot move or strike the hero. */
  heldSeconds: number;
  contactCooldownSeconds: number;
  readonly special: EnemyDefinition['special'];
  specialCooldownSeconds: number;
  /** Above zero while the special attack's warning is showing. */
  windupSeconds: number;
  readonly isImmuneToSlow: boolean;
  readonly burrow: EnemyDefinition['burrow'];
  /** While underground, nothing can target, hit or hold the enemy, but it keeps walking. */
  isUnderground: boolean;
  /** Time until it digs in or comes up again. Unused without `burrow`. */
  burrowSeconds: number;
}

/** A place on the map that freezes towers. See `hazards` in the level content. */
export interface HazardState {
  readonly id: string;
  readonly name: string;
  readonly position: Vec2;
  readonly radius: number;
  readonly timing: {
    readonly cooldownSeconds: number;
    readonly warningSeconds: number;
    readonly freezeSeconds: number;
  };
  cooldownSeconds: number;
  /** Above zero while the warning is showing. */
  windupSeconds: number;
}

export interface HeroState {
  /** Zero means defeated and waiting to respawn. */
  health: number;
  position: Vec2;
  destination: Vec2 | null;
  attackCooldownSeconds: number;
  respawnSeconds: number;
  /** Remaining cooldown by ability ID. */
  readonly abilityCooldowns: Map<string, number>;
}

export interface TowerState {
  readonly id: string;
  readonly definitionId: string;
  readonly padId: string;
  readonly position: Vec2;
  tierIndex: number;
  /** Bought after the highest level, in endless battles only. */
  reinforcements: number;
  targeting: TargetingPolicy;
  targetId: string | null;
  cooldownSeconds: number;
  /** Build and upgrade costs paid so far. */
  investedGold: number;
  boost: { readonly attackSpeedBonus: number; remainingSeconds: number } | null;
  /** While above zero, the tower cannot fire. */
  stunnedSeconds: number;
}

export interface ProjectileState {
  readonly id: string;
  readonly towerDefinitionId: string;
  readonly speed: number;
  readonly damage: number;
  readonly damageType: DamageType;
  readonly targets: readonly MovementClass[];
  readonly areaRadius?: number;
  readonly slow?: SlowEffect;
  readonly targetId: string;
  /** Follows the target while it lives, then stays where the target last was. */
  destination: Vec2;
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
  /** Score from defeated enemies only. Lives are added when the level ends. */
  enemyScore: number;
  wave: WaveState;
  /** In spawn order, which also decides targeting ties. */
  readonly enemies: Map<string, EnemyState>;
  readonly hero: HeroState;
  readonly towers: Map<string, TowerState>;
  readonly projectiles: Map<string, ProjectileState>;
  readonly hazards: readonly HazardState[];
  nextEnemyNumber: number;
  nextTowerNumber: number;
  nextProjectileNumber: number;
}

export function isOver(state: GameState): boolean {
  return state.phase === 'victory' || state.phase === 'defeat';
}
