import { parseCatalog, type ContentCatalog } from './catalog';
import { enemies } from './enemies';
import { heroes } from './heroes';
import { levels } from './levels';
import type { LevelDefinition } from './schemas/level';
import type { WorldDefinition } from './schemas/world';
import { towers } from './towers';
import { worlds } from './worlds';

export const bundledContent = { worlds, levels, towers, enemies, heroes };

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

/** Every level ID in campaign order, across worlds. */
export function getCampaignOrder(): string[] {
  return getCatalog().worlds.flatMap((world) => world.levelIds);
}

/** Returns a world's levels in play order. */
export function getWorldLevels(world: WorldDefinition): LevelDefinition[] {
  return world.levelIds.flatMap((levelId) => findLevel(levelId) ?? []);
}
