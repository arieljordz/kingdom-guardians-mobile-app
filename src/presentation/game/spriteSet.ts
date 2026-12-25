import { Skia, type SkImage } from '@shopify/react-native-skia';

import type { BattleArt } from './battleArt';
import { getEnemyWidth, HERO_WIDTH, TOWER_WIDTH } from './battlefieldLayout';
import {
  battleManifest,
  EFFECT_SIZES,
  PROJECTILE_SPRITES,
  TOWER_ATTACKS,
  TOWER_PICTURE_WIDTH,
} from './battleManifest';
import { ANCHORS, createSheetSprites, createSprite, type Anchor, type Sprite } from './sprites';

/** The pictures of a unit. Anything that could not be loaded is left out. */
export interface UnitSprites {
  readonly still?: Sprite;
  readonly walk?: readonly Sprite[];
  readonly attack?: readonly Sprite[];
}

/** Every moving sprite of the battlefield, cut out and measured once. */
export interface SpriteSet {
  /** By enemy ID. */
  readonly enemies: ReadonlyMap<string, UnitSprites>;
  /** By hero ID. */
  readonly heroes: ReadonlyMap<string, UnitSprites>;
  /** By tower ID, then by level and frame. */
  readonly crews: ReadonlyMap<string, readonly (readonly Sprite[])[]>;
  /** By tower ID. */
  readonly projectiles: ReadonlyMap<string, Sprite>;
  /** By manifest key. Those that fill an area are drawn for a radius of 1. */
  readonly effects: ReadonlyMap<string, readonly Sprite[]>;
}

/** The width of an area effect's picture for a radius of 1. Its circle leaves a margin for glow. */
const AREA_WIDTH = 128 / 54;

/**
 * The picture that stands on the map. Where a part of the tower turns, that is the tower without
 * it, but only while the turning part can be drawn as well.
 */
export function getTowerImage(art: BattleArt, towerId: string, level: number): SkImage | undefined {
  const key = `towers/${towerId}/level-${level}`;
  return (art.has(`${key}-attack`) ? art.get(`${key}-base`) : undefined) ?? art.get(key);
}

function matchKeys(pattern: RegExp): string[] {
  return Array.from(battleManifest.keys()).flatMap((key) => pattern.exec(key)?.[1] ?? []);
}

function moveSprite(sprite: Sprite, x: number, y: number): Sprite {
  const { target } = sprite;
  return {
    ...sprite,
    target: Skia.XYWHRect(target.x + x, target.y + y, target.width, target.height),
    top: sprite.top - y,
  };
}

export function createSpriteSet(art: BattleArt): SpriteSet {
  const cut = (key: string, width: number, anchor: Anchor) => {
    const image = art.get(key);
    const sheet = battleManifest.get(key)?.sheet;
    return image && sheet ? createSheetSprites(image, sheet, width, anchor) : undefined;
  };
  const createUnit = (key: string, width: number): UnitSprites => {
    const image = art.get(key);
    return {
      still: image && createSprite(image, width, ANCHORS.unit),
      walk: cut(`${key}-walk`, width, ANCHORS.unit),
      attack: cut(`${key}-attack`, width, ANCHORS.unit),
    };
  };

  /** Sheets are smaller than the tower's own picture, so they are placed by their corner in it. */
  const createCrew = (towerId: string, level: number, corner: { x: number; y: number }) => {
    const key = `towers/${towerId}/level-${level}`;
    const still = getTowerImage(art, towerId, level);
    const sheet = art.get(`${key}-attack`);
    const grid = battleManifest.get(`${key}-attack`)?.sheet;
    if (!still || !sheet || !grid) return [];
    // Without its base, the turning part would be drawn over the one in the still picture.
    if (battleManifest.has(`${key}-base`) && !art.has(`${key}-base`)) return [];
    const scale = TOWER_WIDTH / TOWER_PICTURE_WIDTH;
    const width = (sheet.width() / grid.columns) * scale;
    const tower = createSprite(still, TOWER_WIDTH, ANCHORS.tower).target;
    return createSheetSprites(sheet, grid, width, { x: 0, y: 0 }).map((sprite) =>
      moveSprite(sprite, tower.x + corner.x * scale, tower.y + corner.y * scale),
    );
  };

  const projectiles = new Map<string, Sprite>();
  for (const [towerId, { key, width }] of Object.entries(PROJECTILE_SPRITES)) {
    const image = art.get(key);
    if (image) projectiles.set(towerId, createSprite(image, width, ANCHORS.center));
  }

  const effects = new Map<string, readonly Sprite[]>();
  for (const [key, size] of Object.entries(EFFECT_SIZES)) {
    const { width, height } = size === 'area' ? { width: AREA_WIDTH, height: 0 } : size;
    const frames = cut(key, width, ANCHORS.center);
    if (!frames) continue;
    effects.set(
      key,
      frames.map((frame) => moveSprite(frame, 0, -height)),
    );
  }
  for (const id of matchKeys(/^enemies\/(.+)-defeat$/)) {
    const key = `enemies/${id}-defeat`;
    const frames = cut(key, getEnemyWidth(id), ANCHORS.unit);
    if (frames) effects.set(key, frames);
  }

  return {
    enemies: new Map(
      matchKeys(/^enemies\/(.+)$/).map((id) => [
        id,
        createUnit(`enemies/${id}`, getEnemyWidth(id)),
      ]),
    ),
    heroes: new Map(
      matchKeys(/^heroes\/(.+)\/unit$/).map((id) => [
        id,
        createUnit(`heroes/${id}/unit`, HERO_WIDTH),
      ]),
    ),
    crews: new Map(
      Object.entries(TOWER_ATTACKS).map(([id, { corners }]) => [
        id,
        corners.map((corner, index) => createCrew(id, index + 1, corner)),
      ]),
    ),
    projectiles,
    effects,
  };
}
