import type { EmitEvent } from '../events';
import { distanceSquared } from '../math/geometry';
import type { EnemyState, GameState } from '../state';
import { TIME_EPSILON } from '../time';

type SpecialAttack = NonNullable<EnemyState['special']>;

/** Wounded bosses recover faster between attacks. */
function currentCooldown(enemy: EnemyState, special: SpecialAttack): number {
  return enemy.health <= enemy.maxHealth * special.enragedBelowHealthFraction
    ? special.enragedCooldownSeconds
    : special.cooldownSeconds;
}

/** Runs each boss's cycle: cooldown, visible warning, then the strike. */
export function updateSpecialAttacks(
  state: GameState,
  deltaSeconds: number,
  emit: EmitEvent,
): void {
  for (const enemy of state.enemies.values()) {
    const { special } = enemy;
    if (!special || enemy.health <= 0) continue;

    if (enemy.windupSeconds > 0) {
      enemy.windupSeconds -= deltaSeconds;
      if (enemy.windupSeconds > TIME_EPSILON) continue;
      strike(state, enemy, special, emit);
      continue;
    }

    enemy.specialCooldownSeconds =
      Math.min(enemy.specialCooldownSeconds, currentCooldown(enemy, special)) - deltaSeconds;
    if (enemy.specialCooldownSeconds > TIME_EPSILON) continue;
    enemy.windupSeconds = special.windupSeconds;
    emit({ type: 'SpecialAttackWarning', enemyId: enemy.id });
  }
}

function strike(
  state: GameState,
  enemy: EnemyState,
  special: SpecialAttack,
  emit: EmitEvent,
): void {
  resetSpecialAttack(enemy);
  for (const tower of state.towers.values()) {
    if (distanceSquared(tower.position, enemy.position) > special.radius * special.radius) continue;
    tower.stunnedSeconds = Math.max(tower.stunnedSeconds, special.stunSeconds);
  }
  emit({
    type: 'SpecialAttackStruck',
    enemyId: enemy.id,
    definitionId: enemy.definitionId,
    position: enemy.position,
    radius: special.radius,
  });
}

function resetSpecialAttack(enemy: EnemyState): void {
  enemy.windupSeconds = 0;
  if (enemy.special) enemy.specialCooldownSeconds = currentCooldown(enemy, enemy.special);
}

/** Cancels an attack during its warning. Returns false when there was nothing to cancel. */
export function interruptSpecialAttack(enemy: EnemyState): boolean {
  if (enemy.windupSeconds <= 0) return false;
  resetSpecialAttack(enemy);
  return true;
}
