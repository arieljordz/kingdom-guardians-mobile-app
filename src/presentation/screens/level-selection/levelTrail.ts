export interface TrailPoint {
  readonly x: number;
  readonly y: number;
}

/** Markers keep this far from the edges, as shares of the map area. */
const MARGIN_X = 0.11;
const HIGH = 0.26;
const LOW = 0.66;
const DOT_SPACING = 26;
/** Dots stop before they run under a marker. */
const MARKER_GAP = 44;

/** Places level markers on a winding trail from left to right, in shares of the area. */
export function layoutTrail(levelCount: number): TrailPoint[] {
  return Array.from({ length: levelCount }, (_, index) => ({
    x: levelCount === 1 ? 0.5 : MARGIN_X + (index / (levelCount - 1)) * (1 - MARGIN_X * 2),
    y: index % 2 === 0 ? LOW : HIGH,
  }));
}

/** Evenly spaced dots between two markers, in points. */
export function layoutDots(from: TrailPoint, to: TrailPoint): TrailPoint[] {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const count = Math.max(Math.floor((distance - MARKER_GAP * 2) / DOT_SPACING), 0);
  if (count === 0) return [];
  return Array.from({ length: count + 1 }, (_, index) => {
    const share = (MARKER_GAP + (index / count) * (distance - MARKER_GAP * 2)) / distance;
    return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
  });
}
