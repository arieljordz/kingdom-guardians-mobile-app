import type { LevelDefinition } from '@/content/schemas/level';
import type { Vec2 } from '@/engine/math/geometry';
import { MAP_HEIGHT, MAP_WIDTH, normalizedToMap } from '@/engine/math/viewport';

import { getRoadPoints, layoutEntrances, layoutPads, ROAD_WIDTH } from './battlefieldLayout';

export type DecorationKind =
  | 'tree'
  | 'pine'
  | 'bush'
  | 'rock'
  | 'cliff'
  | 'mushrooms'
  | 'flowers'
  | 'tuft'
  | 'house'
  | 'banner'
  | 'fence'
  | 'cart';

export interface Decoration {
  readonly kind: DecorationKind;
  /** Where it touches the ground, in map units. */
  readonly position: Vec2;
  readonly width: number;
}

/** Height of each decoration above the ground, as a share of its width. */
const TALLNESS: Record<DecorationKind, number> = {
  tree: 0.88,
  pine: 1.11,
  bush: 0.6,
  rock: 0.55,
  cliff: 0.6,
  mushrooms: 0.6,
  flowers: 0.45,
  tuft: 0.5,
  house: 0.8,
  banner: 1.05,
  fence: 0.35,
  cart: 0.5,
};

const CELL = 92;
/** Scenery continues past the map to fill screens of any shape. */
const OVERFLOW = { x: 900, y: 560 };
const ROAD_GAP = ROAD_WIDTH / 2 + 14;
const ROADSIDE = { spacing: 34, offset: ROAD_WIDTH / 2 + 5 };
/** Free space around a pad, including the tower above it. */
const PAD_ZONE = { side: 66, above: 150, below: 58 };
const ENTRANCE_ZONE = { side: 116, above: 170, below: 70 };
const HERO_ZONE = { side: 50, above: 80, below: 30 };

/** Repeatable random numbers from 0 to 1, so a level always looks the same. */
function createRandom(seed: string): () => number {
  let state = 0;
  for (const letter of seed) state = (Math.imul(state, 31) + letter.charCodeAt(0)) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function distanceToSegment(point: Vec2, a: Vec2, b: Vec2): number {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const lengthSquared = dx * dx + dy * dy;
  const along = ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared;
  const share = Math.min(Math.max(along, 0), 1);
  return Math.hypot(point.x - a.x - dx * share, point.y - a.y - dy * share);
}

function chooseKind(roll: number, isOutside: boolean): [DecorationKind, number] | null {
  if (isOutside) {
    if (roll < 0.46) return ['pine', 136];
    if (roll < 0.72) return ['tree', 172];
    if (roll < 0.86) return ['cliff', 190];
    if (roll < 0.875) return ['house', 190];
    return roll < 0.96 ? ['bush', 96] : null;
  }
  if (roll < 0.06) return ['tree', 150];
  if (roll < 0.14) return ['pine', 118];
  if (roll < 0.17) return ['cliff', 130];
  if (roll < 0.24) return ['bush', 80];
  if (roll < 0.29) return ['rock', 72];
  if (roll < 0.32) return ['banner', 84];
  if (roll < 0.34) return ['cart', 110];
  if (roll < 0.36) return ['fence', 104];
  if (roll < 0.4) return ['mushrooms', 52];
  if (roll < 0.56) return ['flowers', 66];
  return roll < 0.8 ? ['tuft', 48] : null;
}

/**
 * Scatters plants and rocks around a level. They never touch a road, a build pad,
 * an entrance or the hero's start, so they cannot hide anything the player needs.
 */
export function scatterDecorations(level: LevelDefinition): Decoration[] {
  const random = createRandom(level.id);
  const roads = getRoadPoints(level);
  const zones = [
    ...layoutPads(level.buildPads).map(({ position }) => ({ position, ...PAD_ZONE })),
    ...layoutEntrances(level).map(({ position }) => ({ position, ...ENTRANCE_ZONE })),
    { position: normalizedToMap(level.hero.startPosition), ...HERO_ZONE },
  ];

  const overlapsZone = ({ kind, position, width }: Decoration) =>
    zones.some(
      (zone) =>
        Math.abs(position.x - zone.position.x) < width / 2 + zone.side &&
        position.y - width * TALLNESS[kind] < zone.position.y + zone.below &&
        position.y > zone.position.y - zone.above,
    );
  const getRoadDistance = (point: Vec2) =>
    Math.min(
      ...roads.flatMap((corners) =>
        corners.slice(1).map((corner, index) => distanceToSegment(point, corners[index]!, corner)),
      ),
    );

  const isFree = (decoration: Decoration) => {
    if (overlapsZone(decoration)) return false;
    const { kind, position, width } = decoration;
    const height = width * TALLNESS[kind];
    const half = width / 2;
    // The outline is close to an ellipse, so a few points along the middle are enough.
    return [0, 0.5, 1].every((share) => {
      const point = { x: position.x, y: position.y - height * share };
      const reach = ROAD_GAP + half * (share === 1 ? 0.3 : 0.75);
      return getRoadDistance(point) >= reach;
    });
  };

  const decorations: Decoration[] = [];
  for (let top = -OVERFLOW.y; top < MAP_HEIGHT + OVERFLOW.y; top += CELL) {
    for (let left = -OVERFLOW.x; left < MAP_WIDTH + OVERFLOW.x; left += CELL) {
      const position = { x: left + random() * CELL, y: top + random() * CELL };
      const isOutside =
        position.x < -40 ||
        position.x > MAP_WIDTH + 40 ||
        position.y < 40 ||
        position.y > MAP_HEIGHT + 60;
      const choice = chooseKind(random(), isOutside);
      const size = 0.85 + random() * 0.3;
      if (!choice) continue;
      const decoration = { kind: choice[0], position, width: choice[1] * size };
      if (isFree(decoration)) decorations.push(decoration);
    }
  }
  // Stones and grass along the edges make the road look worn into the ground.
  for (const corners of roads) {
    for (const [index, end] of corners.slice(1).entries()) {
      const start = corners[index]!;
      const length = Math.hypot(end.x - start.x, end.y - start.y);
      const [dx, dy] = [(end.x - start.x) / length, (end.y - start.y) / length];
      for (let along = 0; along < length; along += ROADSIDE.spacing) {
        const side = random() < 0.5 ? -1 : 1;
        const offset = side * (ROADSIDE.offset + random() * 12);
        const position = {
          x: start.x + dx * along - dy * offset,
          y: start.y + dy * along + dx * offset,
        };
        const kind = random() < 0.6 ? 'rock' : 'tuft';
        const decoration: Decoration = { kind, position, width: 22 + random() * 18 };
        const isClear = getRoadDistance(position) >= ROADSIDE.offset - 1;
        if (isClear && !overlapsZone(decoration)) decorations.push(decoration);
      }
    }
  }
  // Nearer things are drawn over the ones behind them.
  return decorations.sort((a, b) => a.position.y - b.position.y);
}
