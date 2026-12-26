import { getCatalog } from '@/content';

import { describeRandomPlay } from './describeRandomPlay';
import { createPlan, play } from './playLevel';

/** Later levels may be longer than the first ones, but still fit into a short break. */
const MAX_MINUTES = 10.5;

/** The checks of every level in a world. `plans` holds sensible towers for each level, see createPlan. */
export function describeWorld(worldId: string, plans: Readonly<Record<string, string>>): void {
  const levelIds = Object.keys(plans);

  describe(`the levels of ${worldId}`, () => {
    it('all have a plan', () => {
      const world = getCatalog().worlds.find(({ id }) => id === worldId);
      expect(levelIds).toEqual(world?.levelIds);
    });

    it.each(levelIds)('%s rewards sensible towers over only archers', (id) => {
      const plan = plans[id]!;
      const result = play(id, createPlan(plan));
      if (process.env.SHOW_BALANCE) process.stdout.write(`${id} ${JSON.stringify(result)}\n`);
      expect(result).toMatchObject({ phase: 'victory' });
      expect(result.minutes).toBeLessThan(MAX_MINUTES);
      const onlyArchers = play(id, createPlan(plan.replace(/[a-z]+/g, 'archer')));
      expect(onlyArchers.lives).toBeLessThan(result.lives);
    });

    it.each(levelIds)('%s is lost without a real defense', (id) => {
      expect(play(id, []).phase).toBe('defeat');
      expect(play(id, ['build pad-2 archer']).phase).toBe('defeat');
    });
  });
  describeRandomPlay(worldId);
}
