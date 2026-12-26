import type { EmitEvent } from '../events';
import type { GameState, ProjectileState } from '../state';
import { isValidTarget } from '../targeting';
import { applyDamage, applySlow } from './damageSystem';

export function updateProjectiles(state: GameState, deltaSeconds: number, emit: EmitEvent): void {
  for (const projectile of state.projectiles.values()) {
    const target = state.enemies.get(projectile.targetId);
    if (target) projectile.destination = target.position;

    const { position, destination } = projectile;
    const dx = destination.x - position.x;
    const dy = destination.y - position.y;
    const distance = Math.hypot(dx, dy);
    const step = projectile.speed * deltaSeconds;
    if (distance > step) {
      const progress = step / distance;
      projectile.position = { x: position.x + dx * progress, y: position.y + dy * progress };
      continue;
    }
    state.projectiles.delete(projectile.id);
    resolveImpact(state, projectile, emit);
  }
}

/** Area shots explode even if the target is gone or underground; single-target shots then miss. */
function resolveImpact(state: GameState, projectile: ProjectileState, emit: EmitEvent): void {
  const { areaRadius, slow } = projectile;
  const target = state.enemies.get(projectile.targetId);
  const hits =
    areaRadius === undefined
      ? [target?.isUnderground ? undefined : target]
      : Array.from(state.enemies.values()).filter((enemy) =>
          isValidTarget(enemy, {
            center: projectile.destination,
            radius: areaRadius,
            movementClasses: projectile.targets,
          }),
        );
  if (areaRadius !== undefined || hits[0]) {
    emit({
      type: 'ProjectileHit',
      towerDefinitionId: projectile.towerDefinitionId,
      position: projectile.destination,
      areaRadius,
    });
  }
  for (const enemy of hits) {
    if (!enemy) continue;
    applyDamage(enemy, projectile.damage, projectile.damageType, emit);
    if (slow) applySlow(enemy, slow);
  }
}
