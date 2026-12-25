import type { Vec2 } from './geometry';

export interface Route {
  readonly points: readonly Vec2[];
  /** Distance from the start to each point. */
  readonly distances: readonly number[];
  readonly length: number;
}

export function createRoute(points: readonly Vec2[]): Route {
  const start = points[0];
  if (!start || points.length < 2) throw new Error('A route needs at least two points');
  const distances = [0];
  let length = 0;
  let previous = start;
  for (const point of points.slice(1)) {
    length += Math.hypot(point.x - previous.x, point.y - previous.y);
    distances.push(length);
    previous = point;
  }
  return { points, distances, length };
}

export interface RouteLocation {
  readonly position: Vec2;
  /** Index of the next point to reach; the last index at the end of the route. */
  readonly waypointIndex: number;
}

/** Finds the location `distance` along the route, passing as many points as needed. */
export function locateOnRoute(route: Route, distance: number, fromIndex = 1): RouteLocation {
  const lastIndex = route.points.length - 1;
  let index = Math.min(Math.max(fromIndex, 1), lastIndex);
  while (index < lastIndex && distance >= route.distances[index]!) index++;

  const from = route.points[index - 1]!;
  const to = route.points[index]!;
  const segmentStart = route.distances[index - 1]!;
  const segmentLength = route.distances[index]! - segmentStart;
  const progress = Math.min(Math.max((distance - segmentStart) / segmentLength, 0), 1);
  return {
    waypointIndex: index,
    position: { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress },
  };
}
