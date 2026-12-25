import type { TowerTier } from '@/content/schemas/tower';

import type { EmitEvent } from '../events';
import type { LevelPlan } from '../levelPlan';
import type { GameState, TowerState } from '../state';
import { addGold, trySpendGold } from './economySystem';

export type TowerProblem = 'unknown-tower' | 'max-level' | 'not-enough-gold';

/** Keeps rounding down from losing a coin to floating-point error. */
const ROUNDING_EPSILON = 1e-6;

/** The next level's stats, or null at the highest level. */
export function getNextTier(tower: TowerState, plan: LevelPlan): TowerTier | null {
  return plan.towers.get(tower.definitionId)?.tiers[tower.tierIndex + 1] ?? null;
}

export function getSellValue(tower: TowerState, plan: LevelPlan): number {
  return Math.floor(tower.investedGold * plan.sellRefundFraction + ROUNDING_EPSILON);
}

export function upgradeTower(
  state: GameState,
  plan: LevelPlan,
  towerId: string,
  emit: EmitEvent,
): void {
  const reject = (problem: TowerProblem) => emit({ type: 'TowerRejected', towerId, problem });

  const tower = state.towers.get(towerId);
  if (!tower) return reject('unknown-tower');
  const next = getNextTier(tower, plan);
  if (!next) return reject('max-level');
  if (!trySpendGold(state, next.cost, emit)) return reject('not-enough-gold');

  tower.tierIndex++;
  tower.investedGold += next.cost;
  emit({ type: 'TowerUpgraded', towerId, level: tower.tierIndex + 1 });
}

/** Removes the tower and refunds part of everything spent on it. Shots in flight still land. */
export function sellTower(
  state: GameState,
  plan: LevelPlan,
  towerId: string,
  emit: EmitEvent,
): void {
  const tower = state.towers.get(towerId);
  if (!tower) {
    emit({ type: 'TowerRejected', towerId, problem: 'unknown-tower' });
    return;
  }
  const refund = getSellValue(tower, plan);
  state.towers.delete(towerId);
  emit({ type: 'TowerSold', towerId, padId: tower.padId, refund });
  addGold(state, refund, emit);
}
