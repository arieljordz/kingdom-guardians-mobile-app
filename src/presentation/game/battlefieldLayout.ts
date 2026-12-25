import type { BuildPadDefinition, LevelDefinition } from '@/content/schemas/level';
import { findNearestWithin, type Vec2 } from '@/engine/math/geometry';
import { normalizedToMap, screenToMap, type Viewport } from '@/engine/math/viewport';
import { MIN_TOUCH_SIZE } from '@/presentation/theme/theme';

/** Sizes in logical map units. */
export const ROAD_WIDTH = 70;
export const PAD_SIZE = 84;
export const TOWER_RADIUS = 36;

export interface PadLayout {
  readonly id: string;
  readonly position: Vec2;
}

export function layoutPads(pads: readonly BuildPadDefinition[]): PadLayout[] {
  return pads.map((pad) => ({ id: pad.id, position: normalizedToMap(pad.position) }));
}

/** Builds an SVG path string for each ground route, in map units. */
export function layoutRoads(level: LevelDefinition): string[] {
  return level.paths
    .filter((path) => path.movementClass === 'ground')
    .map((path) =>
      path.waypoints
        .map(normalizedToMap)
        .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
        .join(' '),
    );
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
