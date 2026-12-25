import type { EnemyDefinition } from '@/content/schemas/enemy';
import type { LevelDefinition } from '@/content/schemas/level';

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

/** Level content prepared once for the simulation. Never changes during play. */
export interface LevelPlan {
  readonly levelId: string;
  readonly startingGold: number;
  readonly startingLives: number;
  readonly routes: ReadonlyMap<string, Route>;
  readonly waves: readonly PlannedWave[];
}

export function createLevelPlan(
  level: LevelDefinition,
  enemies: readonly EnemyDefinition[],
): LevelPlan {
  const enemiesById = new Map(enemies.map((enemy) => [enemy.id, enemy]));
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

  return {
    levelId: level.id,
    startingGold: level.startingGold,
    startingLives: level.startingLives,
    routes,
    waves,
  };
}
