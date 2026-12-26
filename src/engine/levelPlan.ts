import type { EnemyDefinition } from '@/content/schemas/enemy';
import type { HeroDefinition } from '@/content/schemas/hero';
import type { HazardDefinition, LevelDefinition } from '@/content/schemas/level';
import type { TowerDefinition } from '@/content/schemas/tower';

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
  readonly waves: readonly PlannedWave[];
  readonly hazards: readonly PlannedHazard[];
}

export function createLevelPlan(level: LevelDefinition, content: EngineContent): LevelPlan {
  const enemiesById = new Map(content.enemies.map((enemy) => [enemy.id, enemy]));
  const routes = new Map(
    level.paths.map((path) => [path.id, createRoute(path.waypoints.map(normalizedToMap))]),
  );

  const waves = level.waves.map((wave) => {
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
    return { id: wave.id, countdownSeconds: wave.countdownSeconds, spawns };
  });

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
    waves,
    hazards: (level.hazards ?? []).map((hazard) => ({
      ...hazard,
      position: normalizedToMap(hazard.position),
    })),
  };
}
