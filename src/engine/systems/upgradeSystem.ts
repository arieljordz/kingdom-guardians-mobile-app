import type { TowerTier } from '@/content/schemas/tower';
import { getReinforcementCost, reinforceTier } from '@/domain/endless';

import type { EmitEvent } from '../events';
import type { LevelPlan } from '../levelPlan';
import type { GameState, TowerState } from '../state';
import { addGold, trySpendGold } from './economySystem';

export type TowerProblem = 'unknown-tower' | 'max-level' | 'not-enough-gold';

/** Keeps rounding down from losing a coin to floating-point error. */
const ROUNDING_EPSILON = 1e-6;

export interface TowerUpgrade {
  readonly cost: number;
  /** The stats after the upgrade. */
  readonly tier: TowerTier;
  readonly isReinforcement: boolean;
}

/** The next level, or in endless battles a reinforcement after the highest one. */
export function getUpgrade(tower: TowerState, plan: LevelPlan): TowerUpgrade | null {
  const tiers = plan.towers.get(tower.definitionId)?.tiers;
  const next = tiers?.[tower.tierIndex + 1];
  if (next) return { cost: next.cost, tier: next, isReinforcement: false };
  const highest = tiers?.[tower.tierIndex];
  if (!highest || !plan.endless) return null;
  const { reinforcement } = plan.endless;
  return {
    cost: getReinforcementCost(highest, tower.reinforcements, reinforcement),
    tier: reinforceTier(highest, tower.reinforcements + 1, reinforcement),
    isReinforcement: true,
  };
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
  const next = getUpgrade(tower, plan);
  if (!next) return reject('max-level');
  if (!trySpendGold(state, next.cost, emit)) return reject('not-enough-gold');

  if (next.isReinforcement) tower.reinforcements++;
  else tower.tierIndex++;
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
