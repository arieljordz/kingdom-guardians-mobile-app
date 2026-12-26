import type { GameState } from '../state';
import { TIME_EPSILON } from '../time';

/** Lets burrowing enemies dig in and come up again. A held enemy cannot dig until it is free. */
export function updateBurrowing(state: GameState, deltaSeconds: number): void {
  for (const enemy of state.enemies.values()) {
    const { burrow } = enemy;
    if (!burrow || enemy.heldSeconds > 0) continue;
    enemy.burrowSeconds -= deltaSeconds;
    if (enemy.burrowSeconds > TIME_EPSILON) continue;
    enemy.isUnderground = !enemy.isUnderground;
    enemy.burrowSeconds = enemy.isUnderground ? burrow.undergroundSeconds : burrow.surfaceSeconds;
  }
}
