import { getCatalog } from '@/content';
import type { GameCommand } from '@/engine/commands';
import { GameEngine } from '@/engine/GameEngine';
import { FIXED_STEP_SECONDS } from '@/engine/GameLoop';

const content = getCatalog();
const STEPS_PER_DECISION = 30;
const MAX_DECISIONS = 2 * 60 * 15;

type Order = `build ${string} ${string}` | `upgrade ${string}`;

/**
 * Plays a level by following a fixed shopping list, buying the next item as soon as it
 * is affordable. It never uses the hero or skips a countdown, so a player has room to do better.
 */
function play(levelId: string, orders: readonly Order[]) {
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

const SENSIBLE_PLANS: Record<string, Order[]> = {
  'forest-road': [
    'build pad-2 archer',
    'build pad-4 archer',
    'build pad-1 archer',
    'upgrade pad-4',
    'build pad-5 archer',
    'upgrade pad-2',
  ],
  'mill-crossing': [
    'build pad-3 archer',
    'build pad-2 mage',
    'build pad-5 mage',
    'upgrade pad-2',
    'build pad-6 cannon',
    'upgrade pad-5',
  ],
  'misty-glade': [
    'build pad-3 archer',
    'build pad-2 mage',
    'build pad-4 archer',
    'upgrade pad-2',
    'upgrade pad-3',
    'build pad-1 mage',
    'upgrade pad-4',
    'build pad-5 cannon',
  ],
  'twin-roads': [
    'build pad-3 archer',
    'build pad-4 mage',
    'build pad-5 archer',
    'build pad-6 cannon',
    'upgrade pad-4',
    'build pad-7 mage',
    'upgrade pad-3',
    'upgrade pad-5',
    'upgrade pad-7',
  ],
  'guardian-grove': [
    'build pad-2 archer',
    'build pad-1 mage',
    'build pad-3 mage',
    'build pad-5 cannon',
    'upgrade pad-1',
    'build pad-4 mage',
    'upgrade pad-2',
    'upgrade pad-3',
    'build pad-6 frost',
    'upgrade pad-4',
    'upgrade pad-1',
    'upgrade pad-3',
  ],
};

describe('MVP levels', () => {
  it('has five levels with a plan for each', () => {
    expect(Object.keys(SENSIBLE_PLANS)).toEqual(content.worlds[0]?.levelIds);
  });

  it.each(Object.entries(SENSIBLE_PLANS))('%s can be won with sensible towers', (id, plan) => {
    const result = play(id, plan);
    if (process.env.SHOW_BALANCE) process.stdout.write(`${id} ${JSON.stringify(result)}\n`);
    expect(result).toMatchObject({ phase: 'victory' });
    expect(result.minutes).toBeLessThan(8);
  });

  it.each(Object.keys(SENSIBLE_PLANS))('%s is lost without towers', (id) => {
    expect(play(id, []).phase).toBe('defeat');
  });

  // Levels with armored enemies must reward mixing towers.
  it.each(['mill-crossing', 'twin-roads', 'guardian-grove'])(
    '%s goes worse with only archers than with mixed towers',
    (id) => {
      const plan = SENSIBLE_PLANS[id]!;
      const planned = plan.filter((order) => order.startsWith('build'));
      const { buildPads } = content.levels.find((level) => level.id === id)!;
      const pads = Array.from(
        new Set([
          ...planned.map((order) => order.split(' ')[1]!),
          ...buildPads.map((pad) => pad.id),
        ]),
      );
      const upgrades = pads.map((padId): Order => `upgrade ${padId}`);
      const onlyArchers = play(id, [
        ...pads.map((padId): Order => `build ${padId} archer`),
        ...upgrades,
        ...upgrades,
      ]);
      expect(onlyArchers.lives).toBeLessThan(play(id, plan).lives);
    },
  );

  it.each(Object.keys(SENSIBLE_PLANS).slice(1))('%s is lost with one lone archer', (id) => {
    expect(play(id, ['build pad-2 archer']).phase).toBe('defeat');
  });
});
