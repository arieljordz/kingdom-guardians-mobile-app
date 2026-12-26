import { getCatalog } from '@/content';

import { play, type Order } from '../support/playLevel';

const content = getCatalog();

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
