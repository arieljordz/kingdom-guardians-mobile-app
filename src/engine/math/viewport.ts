import type { Vec2 } from './geometry';

/** Logical battlefield size. All ranges, speeds and radii use these units. */
export const MAP_WIDTH = 1600;
export const MAP_HEIGHT = 900;

export interface Viewport {
  readonly scale: number;
  readonly offsetX: number;
  readonly offsetY: number;
}

/** Converts an authored 0..1 position to logical map units. */
export function normalizedToMap(point: Vec2): Vec2 {
  return { x: point.x * MAP_WIDTH, y: point.y * MAP_HEIGHT };
}

/** Fits the whole map inside the screen area, centered. Returns null for an empty area. */
export function createViewport(screenWidth: number, screenHeight: number): Viewport | null {
  if (screenWidth <= 0 || screenHeight <= 0) return null;
  const scale = Math.min(screenWidth / MAP_WIDTH, screenHeight / MAP_HEIGHT);
  return {
    scale,
    offsetX: (screenWidth - MAP_WIDTH * scale) / 2,
    offsetY: (screenHeight - MAP_HEIGHT * scale) / 2,
  };
}

export function mapToScreen(viewport: Viewport, point: Vec2): Vec2 {
  return {
    x: point.x * viewport.scale + viewport.offsetX,
    y: point.y * viewport.scale + viewport.offsetY,
  };
}

export function screenToMap(viewport: Viewport, point: Vec2): Vec2 {
  return {
    x: (point.x - viewport.offsetX) / viewport.scale,
    y: (point.y - viewport.offsetY) / viewport.scale,
  };
}
