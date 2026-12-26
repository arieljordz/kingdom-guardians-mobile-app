import {
  effectArt,
  enemyArt,
  enemyDefeatArt,
  enemyWalkArt,
  ground,
  heroArt,
  projectileArt,
  scenery,
  towerArt,
  towerAttackArt,
  towerBaseArt,
  type Picture,
} from '@/presentation/theme/assets';

/** How the frames of an animation are laid out in one picture, row by row. */
export interface SheetGrid {
  readonly columns: number;
  readonly frames: number;
}

export interface BattleAsset {
  readonly source: Picture;
  /** Set when the picture holds an animation. */
  readonly sheet?: SheetGrid;
}

/** These match the sheets in scripts/art/models/. */
export const WALK_SHEET: SheetGrid = { columns: 4, frames: 12 };
export const HERO_ATTACK_SHEET: SheetGrid = { columns: 4, frames: 8 };
const DEFEAT_SHEET: SheetGrid = { columns: 4, frames: 8 };
const HIT_SHEET: SheetGrid = { columns: 3, frames: 6 };
const EFFECT_SHEET: SheetGrid = { columns: 4, frames: 8 };
const SMALL_HITS: ReadonlySet<string> = new Set(['arrow-hit', 'magic-hit']);

/** One row per direction, clockwise from the right, and one column per step of the shot. */
export interface TowerAttack extends SheetGrid {
  /** Towers with one direction do not turn. */
  readonly directions: number;
  /** Where the sheet of each level sits, in pixels of a still picture TOWER_PICTURE_WIDTH wide. */
  readonly corners: readonly { readonly x: number; readonly y: number }[];
  /** The direction shown before the first shot, for towers whose base lacks the turning part. */
  readonly restDirection?: number;
}

export const TOWER_PICTURE_WIDTH = 240;
export const TOWER_ATTACKS: Readonly<Record<string, TowerAttack>> = {
  archer: {
    columns: 6,
    frames: 48,
    directions: 8,
    corners: [
      { x: 56, y: 72 },
      { x: 56, y: 60 },
    ],
  },
  mage: {
    columns: 6,
    frames: 6,
    directions: 1,
    corners: [
      { x: 56, y: 72 },
      { x: 56, y: 58 },
      { x: 56, y: 44 },
    ],
  },
  cannon: {
    columns: 4,
    frames: 32,
    directions: 8,
    corners: [
      { x: 20, y: 68 },
      { x: 20, y: 68 },
      { x: 20, y: 68 },
    ],
    restDirection: 1,
  },
  frost: {
    columns: 6,
    frames: 6,
    directions: 1,
    corners: [
      { x: 56, y: 70 },
      { x: 56, y: 54 },
      { x: 56, y: 38 },
    ],
  },
};

function list(
  sources: Readonly<Record<string, Picture | undefined>>,
  getKey: (id: string) => string,
  sheet?: SheetGrid,
): [string, BattleAsset][] {
  return Object.entries(sources).flatMap(([id, source]) =>
    source === undefined ? [] : [[getKey(id), { source, sheet }]],
  );
}

/** Tower pictures by `<tower>/level-<n>`. */
function byLevel(
  towers: Readonly<Record<string, readonly Picture[]>>,
): Readonly<Record<string, Picture>> {
  return Object.fromEntries(
    Object.entries(towers).flatMap(([id, levels]) =>
      levels.map((source, index) => [`${id}/level-${index + 1}`, source]),
    ),
  );
}

function listTowerAttacks(): [string, BattleAsset][] {
  return Object.entries(towerAttackArt).flatMap(([id, levels]) =>
    list(byLevel({ [id]: levels }), (level) => `towers/${level}-attack`, TOWER_ATTACKS[id]),
  );
}

function pickHeroArt(part: 'unit' | 'walk' | 'attack'): Record<string, Picture | undefined> {
  return Object.fromEntries(Object.entries(heroArt).map(([id, pictures]) => [id, pictures[part]]));
}

/**
 * Every picture the battlefield draws. A key is the file's path in assets/ without its extension,
 * so the naming rules in docs/10-ASSET-MANIFEST.md also decide how pictures are looked up.
 */
export const battleManifest: ReadonlyMap<string, BattleAsset> = new Map([
  ...list(ground, (id) => `scenery/ground/${id}`),
  ...list(scenery, (id) => `scenery/${id}`),
  ...list(byLevel(towerArt), (id) => `towers/${id}`),
  ...list(byLevel(towerBaseArt), (id) => `towers/${id}-base`),
  ...listTowerAttacks(),
  ...list(pickHeroArt('unit'), (id) => `heroes/${id}/unit`),
  ...list(pickHeroArt('walk'), (id) => `heroes/${id}/unit-walk`, WALK_SHEET),
  ...list(pickHeroArt('attack'), (id) => `heroes/${id}/unit-attack`, HERO_ATTACK_SHEET),
  ...list(enemyArt, (id) => `enemies/${id}`),
  ...list(enemyWalkArt, (id) => `enemies/${id}-walk`, WALK_SHEET),
  ...list(enemyDefeatArt, (id) => `enemies/${id}-defeat`, DEFEAT_SHEET),
  ...list(projectileArt, (id) => `projectiles/${id}`),
  ...Object.entries(effectArt).map(([id, source]): [string, BattleAsset] => [
    `effects/${id}`,
    { source, sheet: SMALL_HITS.has(id) ? HIT_SHEET : EFFECT_SHEET },
  ]),
]);

/** Towers without an entry fire a plain shape. */
export const PROJECTILE_SPRITES: Readonly<
  Record<string, { readonly key: string; readonly width: number }>
> = {
  archer: { key: 'projectiles/arrow', width: 46 },
  mage: { key: 'projectiles/magic-orb', width: 56 },
  cannon: { key: 'projectiles/cannonball', width: 50 },
  frost: { key: 'projectiles/ice-shard', width: 54 },
};

/** The hit animation of each tower's shots. */
export const HIT_ANIMATIONS: Readonly<Record<string, string>> = {
  archer: 'effects/arrow-hit',
  mage: 'effects/magic-hit',
  cannon: 'effects/explosion',
  frost: 'effects/frost-hit',
};

/**
 * How large each effect is drawn. Those that fill an area are scaled to its real radius, and the
 * others have a width in map units and may be drawn above the ground.
 */
export type EffectSize = 'area' | { readonly width: number; readonly height: number };
export const EFFECT_SIZES: Readonly<Record<string, EffectSize>> = {
  'effects/arrow-hit': { width: 72, height: 28 },
  'effects/magic-hit': { width: 84, height: 28 },
  'effects/explosion': 'area',
  'effects/frost-hit': 'area',
  'effects/shield-wall': 'area',
  'effects/rally': 'area',
  'effects/root-slam': 'area',
  'effects/fire-breath': 'area',
  'effects/build-dust': { width: 200, height: 0 },
  'effects/upgrade': { width: 180, height: 48 },
};
