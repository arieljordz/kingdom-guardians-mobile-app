import { z } from 'zod';

import { enemySchema } from './schemas/enemy';
import { heroSchema } from './schemas/hero';
import { levelSchema, type LevelDefinition } from './schemas/level';
import { towerSchema } from './schemas/tower';
import { worldSchema } from './schemas/world';

const catalogShape = z.strictObject({
  worlds: z.array(worldSchema).min(1),
  levels: z.array(levelSchema).min(1),
  towers: z.array(towerSchema).min(1),
  enemies: z.array(enemySchema).min(1),
  heroes: z.array(heroSchema).min(1),
});

type CatalogShape = z.infer<typeof catalogShape>;

function findDuplicates(ids: readonly string[]): string[] {
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
}

function findLevelProblems(level: LevelDefinition, catalog: CatalogShape): string[] {
  const problems: string[] = [];
  const paths = new Map(level.paths.map((path) => [path.id, path]));
  const enemies = new Map(catalog.enemies.map((enemy) => [enemy.id, enemy]));
  const towerIds = new Set(catalog.towers.map((tower) => tower.id));

  for (const [kind, items] of [
    ['path', level.paths],
    ['build pad', level.buildPads],
    ['wave', level.waves],
    ['hazard', level.hazards ?? []],
  ] as const) {
    for (const id of findDuplicates(items.map((item) => item.id))) {
      problems.push(`duplicate ${kind} "${id}"`);
    }
  }

  for (const path of level.paths) {
    const hasRepeatedPoint = path.waypoints.some((point, index) => {
      const previous = path.waypoints[index - 1];
      return previous !== undefined && previous.x === point.x && previous.y === point.y;
    });
    if (hasRepeatedPoint) problems.push(`path "${path.id}" repeats a waypoint`);
  }

  if (!catalog.heroes.some((hero) => hero.id === level.hero.heroId)) {
    problems.push(`unknown hero "${level.hero.heroId}"`);
  }

  for (const pad of level.buildPads) {
    for (const towerId of pad.allowedTowerIds ?? []) {
      if (!towerIds.has(towerId))
        problems.push(`pad "${pad.id}" allows unknown tower "${towerId}"`);
    }
  }

  for (const wave of level.waves) {
    for (const group of wave.groups) {
      const enemy = enemies.get(group.enemyId);
      const path = paths.get(group.pathId);
      if (!enemy) problems.push(`wave "${wave.id}" uses unknown enemy "${group.enemyId}"`);
      if (!path) problems.push(`wave "${wave.id}" uses unknown path "${group.pathId}"`);
      if (enemy && path && enemy.movementClass !== path.movementClass) {
        problems.push(`wave "${wave.id}" sends ${enemy.id} along a ${path.movementClass} path`);
      }
    }
  }

  return problems.map((problem) => `level "${level.id}": ${problem}`);
}

function findCatalogProblems(catalog: CatalogShape): string[] {
  const problems: string[] = [];

  for (const [kind, items] of Object.entries(catalog)) {
    for (const id of findDuplicates(items.map((item: { id: string }) => item.id))) {
      problems.push(`duplicate ID "${id}" in ${kind}`);
    }
  }

  const levelIds = new Set(catalog.levels.map((level) => level.id));
  const referencedIds = catalog.worlds.flatMap((world) => world.levelIds);
  for (const id of findDuplicates(referencedIds)) {
    problems.push(`level "${id}" is listed more than once`);
  }
  for (const id of referencedIds) {
    if (!levelIds.has(id)) problems.push(`a world lists unknown level "${id}"`);
  }
  for (const id of levelIds) {
    if (!referencedIds.includes(id)) problems.push(`level "${id}" is not part of any world`);
  }

  return [...problems, ...catalog.levels.flatMap((level) => findLevelProblems(level, catalog))];
}

export const catalogSchema = catalogShape.superRefine((catalog, context) => {
  for (const message of findCatalogProblems(catalog)) {
    context.addIssue({ code: 'custom', message });
  }
});

export type ContentCatalog = z.infer<typeof catalogSchema>;

/** Validates untrusted content. Throws a ZodError that lists every problem. */
export function parseCatalog(raw: unknown): ContentCatalog {
  return catalogSchema.parse(raw);
}
