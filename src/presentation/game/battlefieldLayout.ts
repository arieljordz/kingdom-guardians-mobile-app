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

import { WALK_SHEET } from './battleManifest';

/** Sizes in logical map units. */
export const ROAD_WIDTH = 70;
const ROAD_CORNER_RADIUS = 64;
export const PAD_SIZE = 96;
export const TOWER_RADIUS = 56;
/** The foundation of a tower is the same stone as its empty pad. */
export const PAD_WIDTH = 160;
export const TOWER_WIDTH = PAD_WIDTH;
export const HERO_WIDTH = 142;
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
  jackal: 116,
  'sand-raider': 120,
  burrower: 132,
  'ice-golem': 166,
  'frost-wyvern': 138,
  'fire-imp': 112,
  'magma-brute': 170,
  dragon: 250,
};
const DEFAULT_ENEMY_WIDTH = 112;
/** Map units a unit covers in one cycle: two steps, or one wing beat. */
const STRIDES: Record<string, number> = {
  goblin: 71,
  skeleton: 70,
  orc: 70,
  troll: 64,
  'flying-monster': 52,
  'forest-guardian': 71,
  jackal: 45,
  'sand-raider': 57,
  burrower: 28,
  'ice-golem': 55,
  'frost-wyvern': 56,
  'fire-imp': 50,
  'magma-brute': 60,
  dragon: 78,
  'sir-aldric': 94,
};
const DEFAULT_STRIDE = 48;
/** Where a unit's feet are, as a share of its picture's height. */
export const UNIT_ANCHOR_Y = 0.78;

/**
 * Shots leave from the top of the tower. Single shots land on the body of their target, and those
 * that hit an area land close to the ground. The simulation only knows the ground below them, so
 * this is how far above it they are drawn.
 */
const SHOT_HEIGHTS: Record<string, { readonly start: number; readonly end: number }> = {
  archer: { start: 70, end: 28 },
  mage: { start: 86, end: 28 },
  cannon: { start: 62, end: 10 },
  frost: { start: 92, end: 10 },
};
const DEFAULT_SHOT_HEIGHT = { start: 70, end: 28 };
const SHOT_DESCENT = 90;

export function getShotHeight(towerId: string, travelled: number): number {
  const { start, end } = SHOT_HEIGHTS[towerId] ?? DEFAULT_SHOT_HEIGHT;
  return end + (start - end) * Math.max(1 - travelled / SHOT_DESCENT, 0);
}

/** Turns the direction on the ground into the one on the screen, where the shot also sinks. */
export function getShotAngle(towerId: string, groundAngle: number, travelled: number): number {
  const { start, end } = SHOT_HEIGHTS[towerId] ?? DEFAULT_SHOT_HEIGHT;
  const sink = travelled < SHOT_DESCENT ? (start - end) / SHOT_DESCENT : 0;
  return Math.atan2(Math.sin(groundAngle) + sink, Math.cos(groundAngle));
}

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
 * The walking frame for the distance a unit has covered. Distance instead of time keeps the
 * feet in step with the road when units are slowed, held, paused or played at double speed.
 */
export function getWalkFrame(unitId: string, travelled: number): number {
  const cycles = travelled / (STRIDES[unitId] ?? DEFAULT_STRIDE);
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
