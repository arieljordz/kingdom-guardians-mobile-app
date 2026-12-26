import type { BattleDefinition, EndlessRules } from '@/content/schemas/endless';
import type { EnemyDefinition } from '@/content/schemas/enemy';
import type { HeroDefinition } from '@/content/schemas/hero';
import type { HazardDefinition } from '@/content/schemas/level';
import type { TowerDefinition } from '@/content/schemas/tower';
import { countBattleWaves, getBattleWave, type BattleWave } from '@/domain/waves';

import type { Vec2 } from './math/geometry';
import { createRoute, type Route } from './math/route';
import { normalizedToMap } from './math/viewport';

export interface PlannedSpawn {
  readonly timeSeconds: number;
  readonly enemy: EnemyDefinition;
  readonly pathId: string;
}

export interface PlannedWave {
  readonly id: string;
  readonly countdownSeconds: number;
  readonly healthMultiplier: number;
  readonly livesReward: number;
  /** In spawn order. */
  readonly spawns: readonly PlannedSpawn[];
}

export interface PlannedPad {
  readonly position: Vec2;
  /** Undefined allows every tower. */
  readonly allowedTowerIds?: readonly string[];
}

export type PlannedHazard = Omit<HazardDefinition, 'position'> & { readonly position: Vec2 };

/** The definitions a level can refer to. */
export interface EngineContent {
  readonly enemies: readonly EnemyDefinition[];
  readonly towers: readonly TowerDefinition[];
  readonly heroes: readonly HeroDefinition[];
}

/** Level content prepared once for the simulation. Never changes during play. */
export interface LevelPlan {
  readonly levelId: string;
  readonly startingGold: number;
  readonly startingLives: number;
  readonly sellRefundFraction: number;
  readonly hero: {
    readonly definition: HeroDefinition;
    readonly startPosition: Vec2;
    readonly canMove: boolean;
  };
  readonly routes: ReadonlyMap<string, Route>;
  readonly pads: ReadonlyMap<string, PlannedPad>;
  readonly towers: ReadonlyMap<string, TowerDefinition>;
  /** Null when the waves never end. */
  readonly totalWaves: number | null;
  /** A wave by its index from 0, or undefined after the last one. */
  readonly getWave: (index: number) => PlannedWave | undefined;
  /** Set only for endless battles. */
  readonly endless: EndlessRules | null;
  readonly hazards: readonly PlannedHazard[];
}

export function createLevelPlan(level: BattleDefinition, content: EngineContent): LevelPlan {
  const enemiesById = new Map(content.enemies.map((enemy) => [enemy.id, enemy]));
  const routes = new Map(
    level.paths.map((path) => [path.id, createRoute(path.waypoints.map(normalizedToMap))]),
  );

  const planWave = (wave: BattleWave): PlannedWave => {
    const spawns: PlannedSpawn[] = [];
    let clock = 0;
    for (const group of wave.groups) {
      const enemy = enemiesById.get(group.enemyId);
      if (!enemy) throw new Error(`Unknown enemy "${group.enemyId}" in level "${level.id}"`);
      if (!routes.has(group.pathId)) {
        throw new Error(`Unknown path "${group.pathId}" in level "${level.id}"`);
      }
      const groupStart = clock + group.delaySeconds;
      for (let index = 0; index < group.count; index++) {
        clock = groupStart + index * group.intervalSeconds;
        spawns.push({ timeSeconds: clock, enemy, pathId: group.pathId });
      }
    }
    const { id, countdownSeconds, healthMultiplier, livesReward } = wave;
    return { id, countdownSeconds, healthMultiplier, livesReward, spawns };
  };
  // Endless waves are planned once each, when the engine first asks for them.
  const plannedWaves: (PlannedWave | undefined)[] = [];
  const getWave = (index: number) => {
    if (!plannedWaves[index]) {
      const wave = getBattleWave(level, index + 1);
      if (wave) plannedWaves[index] = planWave(wave);
    }
    return plannedWaves[index];
  };
  // Finds mistakes in the authored waves before the battle starts.
  level.waves.forEach((_, index) => getWave(index));

  const hero = content.heroes.find(({ id }) => id === level.hero.heroId);
  if (!hero) throw new Error(`Unknown hero "${level.hero.heroId}" in level "${level.id}"`);

  return {
    levelId: level.id,
    startingGold: level.startingGold,
    startingLives: level.startingLives,
    sellRefundFraction: level.sellRefundFraction,
    hero: {
      definition: hero,
      startPosition: normalizedToMap(level.hero.startPosition),
      canMove: level.hero.canMove,
    },
    routes,
    pads: new Map(
      level.buildPads.map((pad) => [
        pad.id,
        { position: normalizedToMap(pad.position), allowedTowerIds: pad.allowedTowerIds },
      ]),
    ),
    towers: new Map(content.towers.map((tower) => [tower.id, tower])),
    totalWaves: countBattleWaves(level),
    getWave,
    endless: level.endless?.rules ?? null,
    hazards: (level.hazards ?? []).map((hazard) => ({
      ...hazard,
      position: normalizedToMap(hazard.position),
    })),
  };
}
