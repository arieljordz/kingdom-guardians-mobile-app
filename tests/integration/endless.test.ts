import { describeRandomPlayOf } from '../support/describeRandomPlay';
import { getEndlessBattle, playEndless, type EndlessStyle } from '../support/playEndless';
import { createPlan } from '../support/playLevel';

// A whole run takes several seconds to simulate.
jest.setTimeout(60_000);

const forest = getEndlessBattle('endless-enchanted-forest');
const MIXED = '4 mage, 2 archer, 5 cannon, 3 mage, 1 frost, 6 mage, 7 archer, 8 cannon';
const only = (towerId: string) => createPlan(MIXED.replace(/[a-z]+/g, towerId));

/** The bot never uses the hero, so players have room to do better. */
function run(name: string, style: EndlessStyle) {
  const result = playEndless(forest, style);
  if (process.env.SHOW_BALANCE) process.stdout.write(`${name} ${JSON.stringify(result)}\n`);
  expect(result.phase).toBe('defeat');
  return result;
}

describe('the endless forest', () => {
  let mixed: ReturnType<typeof run>;
  beforeAll(() => {
    mixed = run('mixed', { orders: createPlan(MIXED) });
  });

  it('lets a good defense earn two badges, but ends within half an hour', () => {
    expect(mixed.wavesCompleted).toBeGreaterThanOrEqual(20);
    expect(mixed.minutes).toBeLessThan(30);
  });

  it.each(['mage', 'archer'])('rewards mixed towers over only %s towers', (towerId) => {
    const single = run(`only ${towerId}`, { orders: only(towerId) });
    expect(single.wavesCompleted).toBeLessThan(mixed.wavesCompleted);
  });

  it('makes reinforcing worth its gold', () => {
    const plain = run('no reinforcing', { orders: createPlan(MIXED), reinforce: () => false });
    expect(plain.wavesCompleted).toBeLessThan(mixed.wavesCompleted);
  });

  it('is lost at once without towers', () => {
    expect(run('no towers', { orders: [] }).wavesCompleted).toBeLessThan(3);
  });
});

describeRandomPlayOf([forest]);
