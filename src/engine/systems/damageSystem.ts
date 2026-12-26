import type { DamageType } from '@/content/schemas/common';
import { SCORE_PER_GOLD_REWARD } from '@/domain/scoring';

import type { EmitEvent } from '../events';
import type { EnemyState, GameState, SlowEffect } from '../state';
import { addGold } from './economySystem';

export function applyDamage(
  enemy: EnemyState,
  baseAmount: number,
  damageType: DamageType,
  emit: EmitEvent,
): void {
  if (enemy.health <= 0) return;
  const resistance = damageType === 'true' ? 0 : enemy.resistances[damageType];
  const amount = Math.min(baseAmount * (1 - resistance), enemy.health);
  enemy.health -= amount;
  emit({ type: 'EnemyDamaged', enemyId: enemy.id, amount });
}

/** Slows do not stack. An equal or stronger slow replaces the current one; a weaker one is ignored. */
export function applySlow(enemy: EnemyState, slow: SlowEffect): void {
  if (enemy.isImmuneToSlow) return;
  if (enemy.slow && enemy.slow.fraction > slow.fraction) return;
  enemy.slow = { fraction: slow.fraction, remainingSeconds: slow.durationSeconds };
}

/** Removes defeated enemies and pays each reward once. */
export function resolveDeaths(state: GameState, emit: EmitEvent): void {
  for (const enemy of state.enemies.values()) {
    if (enemy.health > 0) continue;
    state.enemies.delete(enemy.id);
    emit({
      type: 'EnemyDefeated',
      enemyId: enemy.id,
      definitionId: enemy.definitionId,
      goldReward: enemy.goldReward,
      position: enemy.position,
    });
    state.enemyScore += enemy.goldReward * SCORE_PER_GOLD_REWARD;
    addGold(state, enemy.goldReward, emit);
  }
}
