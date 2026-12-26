import type { MovementClass } from '@/content/schemas/common';

import { distanceSquared, type Vec2 } from './math/geometry';
import type { EnemyState } from './state';

export const TARGETING_POLICIES = ['first', 'last', 'strongest', 'closest'] as const;
export type TargetingPolicy = (typeof TARGETING_POLICIES)[number];

export interface TargetArea {
  readonly center: Vec2;
  readonly radius: number;
  readonly movementClasses: readonly MovementClass[];
}

export function isValidTarget(enemy: EnemyState, area: TargetArea): boolean {
  return (
    enemy.health > 0 &&
    !enemy.isUnderground &&
    area.movementClasses.includes(enemy.movementClass) &&
    distanceSquared(enemy.position, area.center) <= area.radius * area.radius
  );
}

/** Higher is better. Distance to the exit is used so that different routes compare fairly. */
function score(enemy: EnemyState, policy: TargetingPolicy, origin: Vec2): number {
  switch (policy) {
    case 'first':
      return enemy.distanceTravelled - enemy.routeLength;
    case 'last':
      return enemy.routeLength - enemy.distanceTravelled;
    case 'strongest':
      return enemy.health;
    case 'closest':
      return -distanceSquared(enemy.position, origin);
  }
}

/** Enemies must be in spawn order: on a tie, the one that spawned first is chosen. */
export function selectTarget(
  enemies: Iterable<EnemyState>,
  area: TargetArea,
  policy: TargetingPolicy,
): EnemyState | null {
  let best: EnemyState | null = null;
  let bestScore = -Infinity;
  for (const enemy of enemies) {
    if (!isValidTarget(enemy, area)) continue;
    const enemyScore = score(enemy, policy, area.center);
    if (enemyScore > bestScore) {
      best = enemy;
      bestScore = enemyScore;
    }
  }
  return best;
}
