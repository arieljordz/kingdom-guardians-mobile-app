export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export function distanceSquared(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

/** Returns the item nearest to `point` within `radius`; ties keep the earlier item. */
export function findNearestWithin<T extends { readonly position: Vec2 }>(
  items: readonly T[],
  point: Vec2,
  radius: number,
): T | null {
  let nearest: T | null = null;
  let nearestDistance = radius * radius;
  for (const item of items) {
    const distance = distanceSquared(item.position, point);
    if (distance < nearestDistance || (nearest === null && distance === nearestDistance)) {
      nearest = item;
      nearestDistance = distance;
    }
  }
  return nearest;
}
