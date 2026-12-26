import type { EmitEvent } from '../events';
import type { LevelPlan } from '../levelPlan';
import type { GameState } from '../state';
import { trySpendGold } from './economySystem';

export type BuildProblem =
  'unknown-pad' | 'unknown-tower' | 'pad-occupied' | 'tower-not-allowed' | 'not-enough-gold';

/** Builds a tower, or reports why it cannot be built and leaves the state unchanged. */
export function buildTower(
  state: GameState,
  plan: LevelPlan,
  padId: string,
  towerDefinitionId: string,
  emit: EmitEvent,
): void {
  const reject = (problem: BuildProblem) => emit({ type: 'BuildRejected', padId, problem });

  const pad = plan.pads.get(padId);
  if (!pad) return reject('unknown-pad');
  const definition = plan.towers.get(towerDefinitionId);
  const firstTier = definition?.tiers[0];
  if (!definition || !firstTier) return reject('unknown-tower');
  for (const tower of state.towers.values()) {
    if (tower.padId === padId) return reject('pad-occupied');
  }
  if (pad.allowedTowerIds && !pad.allowedTowerIds.includes(towerDefinitionId)) {
    return reject('tower-not-allowed');
  }
  if (!trySpendGold(state, firstTier.cost, emit)) return reject('not-enough-gold');

  const id = `tower-${state.nextTowerNumber++}`;
  state.towers.set(id, {
    id,
    definitionId: definition.id,
    padId,
    position: pad.position,
    tierIndex: 0,
    reinforcements: 0,
    targeting: 'first',
    targetId: null,
    cooldownSeconds: 0,
    investedGold: firstTier.cost,
    boost: null,
    stunnedSeconds: 0,
  });
  emit({ type: 'TowerBuilt', towerId: id, definitionId: definition.id, padId });
}
