import { findBattle, getCatalog } from '@/content';
import type { BattleDefinition } from '@/content/schemas/endless';
import { GameEngine } from '@/engine/GameEngine';
import { FIXED_STEP_SECONDS } from '@/engine/GameLoop';
import type { TowerSnapshot } from '@/engine/snapshot';

import type { Order } from './playLevel';

const STEPS_PER_DECISION = 30;
const MAX_DECISIONS = 2 * 60 * 60;

export interface EndlessStyle {
  /** What to buy first, see createPlan. */
  readonly orders: readonly Order[];
  /** Which towers to reinforce once everything is bought, always the cheapest first. */
  readonly reinforce?: (tower: TowerSnapshot) => boolean;
  /** Starts each wave as soon as the one before is complete. */
  readonly isHasty?: boolean;
}

/** Plays an endless map until it is lost. Like `play`, it never uses the hero. */
export function playEndless(
  battle: BattleDefinition,
  { orders, reinforce = () => true, isHasty = false }: EndlessStyle,
) {
  const { towers } = getCatalog();
  const engine = new GameEngine(battle, getCatalog());
  const remaining = [...orders];
  const livesLost: Record<string, number> = {};

  const buyNext = (): boolean => {
    const battleNow = engine.getSnapshot();
    const [action, padId = '', towerDefinitionId = ''] = remaining[0]?.split(' ') ?? [];
    if (action === 'build') {
      const cost = towers.find(({ id }) => id === towerDefinitionId)!.tiers[0]!.cost;
      if (battleNow.gold < cost) return false;
      engine.dispatch({ type: 'BUILD_TOWER', padId, towerDefinitionId });
    } else {
      const candidates = battleNow.towers.filter((tower) =>
        action ? tower.padId === padId : tower.upgrade?.isReinforcement && reinforce(tower),
      );
      const [cheapest] = candidates.sort((a, b) => a.upgrade!.cost - b.upgrade!.cost);
      if (!cheapest || battleNow.gold < cheapest.upgrade!.cost) return false;
      engine.dispatch({ type: 'UPGRADE_TOWER', towerId: cheapest.id });
    }
    remaining.shift();
    engine.tick(FIXED_STEP_SECONDS);
    return true;
  };

  while (remaining.length > 0 && buyNext());
  engine.dispatch({ type: 'START_WAVE' });
  for (let decision = 0; decision < MAX_DECISIONS; decision++) {
    while (buyNext());
    if (isHasty) engine.dispatch({ type: 'START_WAVE' });
    for (let step = 0; step < STEPS_PER_DECISION; step++) engine.tick(FIXED_STEP_SECONDS);
    for (const event of engine.drainEvents()) {
      if (event.type !== 'EnemyEscaped') continue;
      const { definitionId, leakDamage } = event;
      livesLost[definitionId] = (livesLost[definitionId] ?? 0) + leakDamage;
    }
    if (engine.getSnapshot().phase === 'defeat') break;
  }
  const { phase, waveNumber, elapsedSeconds, enemyScore, towers: built } = engine.getSnapshot();
  return {
    phase,
    wavesCompleted: waveNumber - 1,
    minutes: Math.round(elapsedSeconds / 6) / 10,
    score: enemyScore,
    livesLost,
    reinforcements: built.reduce((total, tower) => total + tower.reinforcements, 0),
  };
}

export function getEndlessBattle(id: string): BattleDefinition {
  const battle = findBattle(id);
  if (!battle?.endless) throw new Error(`"${id}" is not an endless map`);
  return battle;
}
