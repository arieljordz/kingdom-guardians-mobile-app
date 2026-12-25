import type { EmitEvent } from '../events';
import type { LevelPlan } from '../levelPlan';
import { locateOnRoute, type Route } from '../math/route';
import type { EnemyState, GameState } from '../state';

function routeOf(enemy: EnemyState, plan: LevelPlan): Route {
  const route = plan.routes.get(enemy.pathId);
  if (!route) throw new Error(`Unknown path "${enemy.pathId}"`);
  return route;
}

export function moveEnemies(state: GameState, plan: LevelPlan, deltaSeconds: number): void {
  for (const enemy of state.enemies.values()) {
    const route = routeOf(enemy, plan);
    enemy.distanceTravelled = Math.min(
      enemy.distanceTravelled + enemy.speed * deltaSeconds,
      route.length,
    );
    const location = locateOnRoute(route, enemy.distanceTravelled, enemy.waypointIndex);
    enemy.position = location.position;
    enemy.waypointIndex = location.waypointIndex;
  }
}

/** Removes enemies that reached the exit and takes their leak damage once each. */
export function resolveEscapes(state: GameState, plan: LevelPlan, emit: EmitEvent): void {
  for (const enemy of state.enemies.values()) {
    if (enemy.distanceTravelled < routeOf(enemy, plan).length) continue;
    state.enemies.delete(enemy.id);
    emit({ type: 'EnemyEscaped', enemyId: enemy.id, leakDamage: enemy.leakDamage });
    if (state.lives === 0) continue;
    state.lives = Math.max(state.lives - enemy.leakDamage, 0);
    emit({ type: 'LifeChanged', lives: state.lives });
  }
}
