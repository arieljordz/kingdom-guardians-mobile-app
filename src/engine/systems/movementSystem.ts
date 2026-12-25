import type { EmitEvent } from '../events';
import type { LevelPlan } from '../levelPlan';
import { locateOnRoute, type Route } from '../math/route';
import type { EnemyState, GameState } from '../state';
import { TIME_EPSILON } from '../time';

function routeOf(enemy: EnemyState, plan: LevelPlan): Route {
  const route = plan.routes.get(enemy.pathId);
  if (!route) throw new Error(`Unknown path "${enemy.pathId}"`);
  return route;
}

export function moveEnemies(state: GameState, plan: LevelPlan, deltaSeconds: number): void {
  for (const enemy of state.enemies.values()) {
    const route = routeOf(enemy, plan);
    enemy.distanceTravelled = Math.min(
      enemy.distanceTravelled + currentSpeed(enemy) * deltaSeconds,
      route.length,
    );
    const location = locateOnRoute(route, enemy.distanceTravelled, enemy.waypointIndex);
    enemy.position = location.position;
    enemy.waypointIndex = location.waypointIndex;
    updateEffects(enemy, deltaSeconds);
  }
}

function currentSpeed(enemy: EnemyState): number {
  if (enemy.heldSeconds > 0) return 0;
  return enemy.speed * (1 - (enemy.slow?.fraction ?? 0));
}

function updateEffects(enemy: EnemyState, deltaSeconds: number): void {
  enemy.heldSeconds -= deltaSeconds;
  if (enemy.heldSeconds <= TIME_EPSILON) enemy.heldSeconds = 0;
  if (!enemy.slow) return;
  enemy.slow.remainingSeconds -= deltaSeconds;
  if (enemy.slow.remainingSeconds <= TIME_EPSILON) enemy.slow = null;
}

/** Removes enemies that reached the exit and takes their leak damage once each. */
export function resolveEscapes(state: GameState, emit: EmitEvent): void {
  for (const enemy of state.enemies.values()) {
    if (enemy.distanceTravelled < enemy.routeLength) continue;
    state.enemies.delete(enemy.id);
    emit({
      type: 'EnemyEscaped',
      enemyId: enemy.id,
      definitionId: enemy.definitionId,
      leakDamage: enemy.leakDamage,
    });
    if (state.lives === 0) continue;
    state.lives = Math.max(state.lives - enemy.leakDamage, 0);
    emit({ type: 'LifeChanged', lives: state.lives });
  }
}
