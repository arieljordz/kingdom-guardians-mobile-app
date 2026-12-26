import { z } from 'zod';

import { endlessMapSchema, type EndlessMapDefinition } from './schemas/endless';
import { enemySchema } from './schemas/enemy';
import { heroSchema } from './schemas/hero';
import { levelSchema, type LevelDefinition, type SpawnGroup } from './schemas/level';
import { towerSchema } from './schemas/tower';
import { worldSchema } from './schemas/world';

const catalogShape = z.strictObject({
  worlds: z.array(worldSchema).min(1),
  levels: z.array(levelSchema).min(1),
  towers: z.array(towerSchema).min(1),
  enemies: z.array(enemySchema).min(1),
  heroes: z.array(heroSchema).min(1),
  endlessMaps: z.array(endlessMapSchema),
});

type CatalogShape = z.infer<typeof catalogShape>;

function findDuplicates(ids: readonly string[]): string[] {
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
}

/** Checks that enemies exist and walk or fly along a path meant for them. */
function findGroupProblems(
  groups: readonly SpawnGroup[],
  level: LevelDefinition,
  catalog: CatalogShape,
): string[] {
  return groups.flatMap((group) => {
    const enemy = catalog.enemies.find(({ id }) => id === group.enemyId);
    const path = level.paths.find(({ id }) => id === group.pathId);
    const problems: string[] = [];
    if (!enemy) problems.push(`uses unknown enemy "${group.enemyId}"`);
    if (!path) problems.push(`uses unknown path "${group.pathId}"`);
    if (enemy && path && enemy.movementClass !== path.movementClass) {
      problems.push(`sends ${enemy.id} along a ${path.movementClass} path`);
    }
    return problems;
  });
}

function findEndlessProblems(map: EndlessMapDefinition, catalog: CatalogShape): string[] {
  const { patterns, bossWave } = map.rules;
  const world = catalog.worlds.find(({ id }) => id === map.worldId);
  const level = catalog.levels.find(({ id }) => id === map.levelId);
  const boss = catalog.enemies.find(({ id }) => id === bossWave.boss.enemyId);
  const problems: string[] = [];
  if (!world) problems.push(`unknown world "${map.worldId}"`);
  else if (!level || !world.levelIds.includes(level.id)) {
    problems.push(`level "${map.levelId}" is not part of its world`);
  }
  if (boss && !boss.isBoss) problems.push(`"${boss.id}" is not a boss`);
  // The set of open patterns only changes where one starts or ends.
  const changes = patterns.flatMap(({ fromWave, untilWave }) =>
    untilWave === undefined ? [fromWave] : [fromWave, untilWave + 1],
  );
  for (const wave of new Set([1, ...changes])) {
    const isCovered = patterns.some(
      ({ fromWave, untilWave = Infinity }) => fromWave <= wave && wave <= untilWave,
    );
    if (!isCovered) problems.push(`no pattern for wave ${wave}`);
  }
  if (level) {
    const groups = [...patterns.flatMap((p) => p.groups), bossWave.boss, ...bossWave.escorts];
    problems.push(...findGroupProblems(groups, level, catalog));
  }
  return problems.map((problem) => `endless map "${map.id}": ${problem}`);
}

function findLevelProblems(level: LevelDefinition, catalog: CatalogShape): string[] {
  const problems: string[] = [];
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
    for (const problem of findGroupProblems(wave.groups, level, catalog)) {
      problems.push(`wave "${wave.id}" ${problem}`);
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

  // Levels and endless maps share their routes, so their IDs must differ.
  for (const { id } of catalog.endlessMaps) {
    if (levelIds.has(id)) problems.push(`endless map "${id}" has the ID of a level`);
  }
  for (const id of findDuplicates(catalog.endlessMaps.map(({ worldId }) => worldId))) {
    problems.push(`world "${id}" has more than one endless map`);
  }

  return [
    ...problems,
    ...catalog.levels.flatMap((level) => findLevelProblems(level, catalog)),
    ...catalog.endlessMaps.flatMap((map) => findEndlessProblems(map, catalog)),
  ];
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
