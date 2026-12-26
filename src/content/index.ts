import { isEndlessUnlocked } from '@/domain/endless';
import type { LevelProgress } from '@/domain/progression';

import { parseCatalog, type ContentCatalog } from './catalog';
import { endlessMaps } from './endless';
import { enemies } from './enemies';
import { heroes } from './heroes';
import { levels } from './levels';
import type { BattleDefinition, EndlessMapDefinition } from './schemas/endless';
import type { LevelDefinition } from './schemas/level';
import type { WorldDefinition } from './schemas/world';
import { towers } from './towers';
import { worlds } from './worlds';

export const bundledContent = { worlds, levels, towers, enemies, heroes, endlessMaps };

let cachedCatalog: ContentCatalog | undefined;

export function getCatalog(): ContentCatalog {
  cachedCatalog ??= parseCatalog(bundledContent);
  return cachedCatalog;
}

export function findWorld(worldId: string): WorldDefinition | undefined {
  return getCatalog().worlds.find((world) => world.id === worldId);
}

export function findLevel(levelId: string): LevelDefinition | undefined {
  return getCatalog().levels.find((level) => level.id === levelId);
}

/** The endless map that opens after a world, if it has one. */
export function findEndlessMap(worldId: string): EndlessMapDefinition | undefined {
  return getCatalog().endlessMaps.find((map) => map.worldId === worldId);
}

export function isEndlessMapUnlocked(
  mapId: string,
  levels: ReadonlyMap<string, LevelProgress>,
): boolean {
  const map = getCatalog().endlessMaps.find(({ id }) => id === mapId);
  const world = map && findWorld(map.worldId);
  return world !== undefined && isEndlessUnlocked(world.levelIds, levels);
}

function createEndlessBattle(map: EndlessMapDefinition): BattleDefinition | undefined {
  const level = findLevel(map.levelId);
  if (!level) return undefined;
  return {
    ...level,
    id: map.id,
    name: map.name,
    briefing: map.briefing,
    strategy: map.strategy,
    startingGold: map.startingGold,
    hasTutorial: false,
    waves: [],
    endless: { rules: map.rules, badgeWaves: map.badgeWaves },
  };
}

const endlessBattles = new Map<string, BattleDefinition | undefined>();

/** A level or an endless map. Always the same object for an ID, so screens can compare it. */
export function findBattle(id: string): BattleDefinition | undefined {
  const map = getCatalog().endlessMaps.find((candidate) => candidate.id === id);
  if (!map) return findLevel(id);
  if (!endlessBattles.has(id)) endlessBattles.set(id, createEndlessBattle(map));
  return endlessBattles.get(id);
}

/** Every level ID in campaign order, across worlds. */
export function getCampaignOrder(): string[] {
  return getCatalog().worlds.flatMap((world) => world.levelIds);
}

/** Returns a world's levels in play order. */
export function getWorldLevels(world: WorldDefinition): LevelDefinition[] {
  return world.levelIds.flatMap((levelId) => findLevel(levelId) ?? []);
}
