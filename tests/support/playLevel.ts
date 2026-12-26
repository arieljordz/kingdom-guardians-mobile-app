import { getCatalog } from '@/content';
import type { GameCommand } from '@/engine/commands';
import { GameEngine } from '@/engine/GameEngine';
import { FIXED_STEP_SECONDS } from '@/engine/GameLoop';

const STEPS_PER_DECISION = 30;
const MAX_DECISIONS = 2 * 60 * 15;

export type Order = `build ${string} ${string}` | `upgrade ${string}`;

/**
 * Plays a level by following a fixed shopping list, buying the next item as soon as it
 * is affordable. It never uses the hero or skips a countdown, so a player has room to do better.
 */
export function play(levelId: string, orders: readonly Order[]) {
  const content = getCatalog();
  const level = content.levels.find(({ id }) => id === levelId)!;
  const engine = new GameEngine(level, content);
  const remaining = [...orders];

  const buyNext = () => {
    const [action, padId, towerDefinitionId = ''] = remaining[0]?.split(' ') ?? [];
    if (!action || !padId) return false;
    const { gold, towers } = engine.getSnapshot();
    const tower = towers.find((candidate) => candidate.padId === padId);
    const cost =
      action === 'build'
        ? content.towers.find(({ id }) => id === towerDefinitionId)!.tiers[0]!.cost
        : tower!.upgrade!.cost;
    if (gold < cost) return false;
    const command: GameCommand =
      action === 'build'
        ? { type: 'BUILD_TOWER', padId, towerDefinitionId }
        : { type: 'UPGRADE_TOWER', towerId: tower!.id };
    engine.dispatch(command);
    engine.tick(FIXED_STEP_SECONDS);
    remaining.shift();
    return true;
  };

  while (buyNext());
  engine.dispatch({ type: 'START_WAVE' });
  for (let decision = 0; decision < MAX_DECISIONS; decision++) {
    while (buyNext());
    for (let step = 0; step < STEPS_PER_DECISION; step++) engine.tick(FIXED_STEP_SECONDS);
    const { phase } = engine.getSnapshot();
    if (phase === 'victory' || phase === 'defeat') break;
  }
  const { phase, lives, waveNumber, elapsedSeconds } = engine.getSnapshot();
  return { phase, lives, waveNumber, minutes: elapsedSeconds / 60, unbought: remaining.length };
}

const FIRST_TOWERS = 4;

/**
 * Turns "4 mage, 2 archer" into orders the way a careful player would shop: a few towers and their
 * first upgrade, then the other towers, then the best upgrades. Numbers are build pads.
 */
export function createPlan(towers: string): Order[] {
  const list = towers.split(', ').map((entry) => {
    const [pad, towerId] = entry.split(' ');
    return { padId: `pad-${pad}`, towerId };
  });
  const build = ({ padId, towerId }: (typeof list)[number]): Order => `build ${padId} ${towerId}`;
  const upgrade = ({ padId }: (typeof list)[number]): Order => `upgrade ${padId}`;
  const [first, others] = [list.slice(0, FIRST_TOWERS), list.slice(FIRST_TOWERS)];
  return [
    ...first.map(build),
    ...first.map(upgrade),
    ...others.flatMap((tower) => [build(tower), upgrade(tower)]),
    ...list.map(upgrade),
  ];
}
