import type { TowerTier } from '@/content/schemas/tower';

import type { LevelPlan } from './levelPlan';
import type { Vec2 } from './math/geometry';
import type { GamePhase, GameSpeed, GameState, WaveStatus } from './state';
import { getTowerStats } from './systems/towerSystem';
import { getSellValue, getUpgrade } from './systems/upgradeSystem';
import { countRemainingEnemies, getEarlyStartGold } from './systems/waveSystem';
import type { TargetingPolicy } from './targeting';

export interface EnemySnapshot {
  readonly id: string;
  readonly definitionId: string;
  readonly position: Vec2;
  readonly healthFraction: number;
  readonly isSlowed: boolean;
  readonly isHeld: boolean;
  readonly isUnderground: boolean;
  /** Set while a special attack's warning is showing. Progress runs from 0 to 1. */
  readonly warning: {
    readonly name: string;
    readonly radius: number;
    readonly progress: number;
  } | null;
}

export interface HazardSnapshot {
  readonly id: string;
  readonly name: string;
  readonly position: Vec2;
  readonly radius: number;
  /** Runs from 0 to 1 while the warning is showing. Null in between. */
  readonly warningProgress: number | null;
}

export interface HeroSnapshot {
  readonly definitionId: string;
  readonly position: Vec2;
  readonly destination: Vec2 | null;
  /** Zero while waiting to respawn. */
  readonly health: number;
  readonly maxHealth: number;
  readonly respawnSeconds: number;
  readonly abilities: readonly { readonly id: string; readonly cooldownSeconds: number }[];
}

/** What the next upgrade costs and changes. */
export interface UpgradeSnapshot {
  readonly cost: number;
  /** True after the highest level, in endless battles. */
  readonly isReinforcement: boolean;
  /** Every stat after the upgrade. */
  readonly tier: TowerTier;
  readonly damage: number;
  readonly range: number;
  readonly cooldownSeconds: number;
}

export interface TowerSnapshot {
  readonly id: string;
  readonly definitionId: string;
  readonly padId: string;
  readonly position: Vec2;
  readonly level: number;
  readonly reinforcements: number;
  /** Every stat right now. */
  readonly tier: TowerTier;
  readonly damage: number;
  readonly range: number;
  readonly cooldownSeconds: number;
  readonly targeting: TargetingPolicy;
  /** Null when there is nothing left to buy. */
  readonly upgrade: UpgradeSnapshot | null;
  readonly sellValue: number;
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
  readonly enemyScore: number;
  readonly waveStatus: WaveStatus;
  /** 1-based number of the current or upcoming wave. */
  readonly waveNumber: number;
  /** Null when the waves never end. */
  readonly totalWaves: number | null;
  readonly countdownSeconds: number;
  /** Paid if the player starts the next wave now. Zero outside endless battles. */
  readonly earlyStartGold: number;
  readonly enemiesRemaining: number;
  readonly hero: HeroSnapshot;
  readonly towers: readonly TowerSnapshot[];
  /** Positions of towers currently boosted by a hero ability. */
  readonly boostedTowers: readonly Vec2[];
  /** Positions of towers that cannot fire right now. */
  readonly stunnedTowers: readonly Vec2[];
  readonly enemies: readonly EnemySnapshot[];
  readonly projectiles: readonly ProjectileSnapshot[];
  readonly hazards: readonly HazardSnapshot[];
}

export function createTowerSnapshots(state: GameState, plan: LevelPlan): TowerSnapshot[] {
  return Array.from(state.towers.values(), (tower) => {
    const { tier } = getTowerStats(tower, plan);
    const next = getUpgrade(tower, plan);
    return {
      id: tower.id,
      definitionId: tower.definitionId,
      padId: tower.padId,
      position: tower.position,
      level: tower.tierIndex + 1,
      reinforcements: tower.reinforcements,
      tier,
      damage: tier.damage,
      range: tier.range,
      cooldownSeconds: tier.cooldownSeconds,
      targeting: tower.targeting,
      upgrade: next && {
        cost: next.cost,
        isReinforcement: next.isReinforcement,
        tier: next.tier,
        damage: next.tier.damage,
        range: next.tier.range,
        cooldownSeconds: next.tier.cooldownSeconds,
      },
      sellValue: getSellValue(tower, plan),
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
    enemyScore: state.enemyScore,
    waveStatus: state.wave.status,
    waveNumber: state.wave.index + 1,
    totalWaves: plan.totalWaves,
    countdownSeconds: state.wave.countdownSeconds,
    earlyStartGold: getEarlyStartGold(state, plan),
    enemiesRemaining: countRemainingEnemies(state, plan),
    hero: {
      definitionId: plan.hero.definition.id,
      position: state.hero.position,
      destination: state.hero.destination,
      health: state.hero.health,
      maxHealth: plan.hero.definition.maxHealth,
      respawnSeconds: state.hero.respawnSeconds,
      abilities: Array.from(state.hero.abilityCooldowns, ([id, cooldownSeconds]) => ({
        id,
        cooldownSeconds,
      })),
    },
    towers,
    boostedTowers: Array.from(state.towers.values()).flatMap((tower) =>
      tower.boost ? [tower.position] : [],
    ),
    stunnedTowers: Array.from(state.towers.values()).flatMap((tower) =>
      tower.stunnedSeconds > 0 ? [tower.position] : [],
    ),
    enemies: Array.from(state.enemies.values(), (enemy) => ({
      id: enemy.id,
      definitionId: enemy.definitionId,
      position: enemy.position,
      healthFraction: enemy.health / enemy.maxHealth,
      isSlowed: enemy.slow !== null,
      isHeld: enemy.heldSeconds > 0,
      isUnderground: enemy.isUnderground,
      warning:
        enemy.special && enemy.windupSeconds > 0
          ? {
              name: enemy.special.name,
              radius: enemy.special.radius,
              progress: 1 - enemy.windupSeconds / enemy.special.windupSeconds,
            }
          : null,
    })),
    projectiles: Array.from(state.projectiles.values(), (projectile) => ({
      id: projectile.id,
      towerDefinitionId: projectile.towerDefinitionId,
      position: projectile.position,
    })),
    hazards: state.hazards.map(({ id, name, position, radius, timing, windupSeconds }) => ({
      id,
      name,
      position,
      radius,
      warningProgress: windupSeconds > 0 ? 1 - windupSeconds / timing.warningSeconds : null,
    })),
  };
}
