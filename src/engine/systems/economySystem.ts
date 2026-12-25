import type { EmitEvent } from '../events';
import type { GameState } from '../state';

/** All gold changes go through these two functions. */
export function addGold(state: GameState, amount: number, emit: EmitEvent): void {
  if (amount <= 0) return;
  state.gold += amount;
  emit({ type: 'GoldChanged', gold: state.gold });
}

/** Returns false and changes nothing when there is not enough gold. */
export function trySpendGold(state: GameState, amount: number, emit: EmitEvent): boolean {
  if (amount < 0 || state.gold < amount) return false;
  state.gold -= amount;
  emit({ type: 'GoldChanged', gold: state.gold });
  return true;
}
