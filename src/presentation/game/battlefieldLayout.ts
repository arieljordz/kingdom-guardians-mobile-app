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
const ROAD_CORNER_RADIUS = 64;
export const PAD_SIZE = 96;
export const TOWER_RADIUS = 56;
/** How far above its pad the middle of a tower is drawn. */
export const TOWER_BODY_OFFSET = 62;

/** Picture width in map units. Bigger threats look bigger. */
const ENEMY_WIDTHS: Record<string, number> = {
  goblin: 108,
  skeleton: 108,
  orc: 132,
  troll: 164,
  'flying-monster': 132,
  'forest-guardian': 236,
};
const DEFAULT_ENEMY_WIDTH = 112;
/** How walking frames are laid out in a picture. Matches scripts/art/models/units.js. */
export const WALK_SHEET = { columns: 4, frames: 12 };
/** Map units an enemy covers in one cycle: two steps, or one wing beat. */
const ENEMY_STRIDES: Record<string, number> = {
  goblin: 50,
  skeleton: 48,
  orc: 48,
  troll: 44,
  'flying-monster': 52,
  'forest-guardian': 46,
};
const DEFAULT_ENEMY_STRIDE = 48;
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

/**
 * The walking frame for the distance an enemy has covered. Distance instead of time keeps the
 * feet in step with the road when enemies are slowed, held, paused or played at double speed.
 */
export function getWalkFrame(enemyId: string, travelled: number): number {
  const cycles = travelled / (ENEMY_STRIDES[enemyId] ?? DEFAULT_ENEMY_STRIDE);
  return Math.floor(cycles * WALK_SHEET.frames) % WALK_SHEET.frames;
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

/** The point `distance` units from one point towards another, but at most halfway. */
function moveTowards(from: Vec2, to: Vec2, distance: number): Vec2 {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const share = Math.min(distance / length, 0.5);
  return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
}

/**
 * Builds an SVG path string for each ground route, in map units. Corners are rounded,
 * but the sharp turn that enemies take stays on the road.
 */
export function layoutRoads(level: LevelDefinition): string[] {
  return getRoadPoints(level).map((points) =>
    points
      .map((point, index) => {
        const [previous, next] = [points[index - 1], points[index + 1]];
        if (!previous || !next) {
          const { x, y } = moveOutward(point, -ENTRANCE_INSET);
          return `${previous ? 'L' : 'M'} ${x} ${y}`;
        }
        const start = moveTowards(point, previous, ROAD_CORNER_RADIUS);
        const end = moveTowards(point, next, ROAD_CORNER_RADIUS);
        return `L ${start.x} ${start.y} Q ${point.x} ${point.y} ${end.x} ${end.y}`;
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
