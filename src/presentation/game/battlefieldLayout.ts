import type { BuildPadDefinition, LevelDefinition } from '@/content/schemas/level';
import { findNearestWithin, type Vec2 } from '@/engine/math/geometry';
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  normalizedToMap,
  screenToMap,
  type Viewport,
} from '@/engine/math/viewport';
import { MIN_TOUCH_SIZE } from '@/presentation/theme/dimensions';

/** Sizes in logical map units. */
export const ROAD_WIDTH = 70;
export const PAD_SIZE = 84;
export const TOWER_RADIUS = 46;
/** How far above its pad the middle of a tower is drawn. */
export const TOWER_BODY_OFFSET = 62;

/** Picture width in map units. Bigger threats look bigger. */
const ENEMY_WIDTHS: Record<string, number> = {
  goblin: 92,
  skeleton: 92,
  orc: 116,
  troll: 146,
  'flying-monster': 116,
  'forest-guardian': 220,
};
const DEFAULT_ENEMY_WIDTH = 100;
/** Where a unit's feet are, as a share of its picture's height. */
export const UNIT_ANCHOR_Y = 0.78;

/** Entrances stand slightly inside the map, so they are visible on every screen. Roads end under them. */
const ENTRANCE_INSET = 34;

export interface PadLayout {
  readonly id: string;
  readonly position: Vec2;
}

export interface Entrance {
  readonly kind: 'cave' | 'gate';
  readonly position: Vec2;
}

export function getEnemyWidth(enemyId: string): number {
  return ENEMY_WIDTHS[enemyId] ?? DEFAULT_ENEMY_WIDTH;
}

export function layoutPads(pads: readonly BuildPadDefinition[]): PadLayout[] {
  return pads.map((pad) => ({ id: pad.id, position: normalizedToMap(pad.position) }));
}

/** The corners of each ground route, in map units. */
export function getRoadPoints(level: LevelDefinition): Vec2[][] {
  return level.paths
    .filter((path) => path.movementClass === 'ground')
    .map((path) => path.waypoints.map(normalizedToMap));
}

function moveOutward({ x, y }: Vec2, distance: number): Vec2 {
  if (x <= 0) return { x: x - distance, y };
  if (x >= MAP_WIDTH) return { x: x + distance, y };
  if (y <= 0) return { x, y: y - distance };
  if (y >= MAP_HEIGHT) return { x, y: y + distance };
  return { x, y };
}

/** Builds an SVG path string for each ground route, in map units. */
export function layoutRoads(level: LevelDefinition): string[] {
  return getRoadPoints(level).map((points) =>
    points
      .map((point, index) => {
        const isEnd = index === 0 || index === points.length - 1;
        const { x, y } = isEnd ? moveOutward(point, -ENTRANCE_INSET) : point;
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' '),
  );
}

/** Where enemies appear and what they are trying to reach. Roads may share an end. */
export function layoutEntrances(level: LevelDefinition): Entrance[] {
  const entrances = new Map<string, Entrance>();
  for (const points of getRoadPoints(level)) {
    const ends = [
      ['cave', points[0]],
      ['gate', points[points.length - 1]],
    ] as const;
    for (const [kind, point] of ends) {
      if (!point) continue;
      entrances.set(`${kind}-${point.x}-${point.y}`, {
        kind,
        position: moveOutward(point, -ENTRANCE_INSET),
      });
    }
  }
  return Array.from(entrances.values());
}

/** Finds the pad under a tap, keeping the touch target large on small screens. */
export function findTappedPad(
  pads: readonly PadLayout[],
  viewport: Viewport,
  tap: Vec2,
): PadLayout | null {
  const touchRadius = Math.max(PAD_SIZE / 2, MIN_TOUCH_SIZE / 2 / viewport.scale);
  return findNearestWithin(pads, screenToMap(viewport, tap), touchRadius);
}
