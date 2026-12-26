import { GameSession } from '@/application/GameSession';
import { getCatalog } from '@/content';
import { GameEngine } from '@/engine/GameEngine';
import { FIXED_STEP_SECONDS } from '@/engine/GameLoop';
import { MAX_ACTIVE_ENEMIES } from '@/engine/systems/waveSystem';

import { describeRandomPlay } from '../support/describeRandomPlay';

const content = getCatalog();

describeRandomPlay('enchanted-forest');

describe('frame rate', () => {
  /** Plays the same battle at one frame rate and speed, acting at the same simulation times. */
  const play = (framesPerSecond: number, speed: 1 | 2) => {
    const session = new GameSession(content.levels[1]!);
    session.dispatch({ type: 'SET_SPEED', speed });
    session.dispatch({ type: 'BUILD_TOWER', padId: 'pad-2', towerDefinitionId: 'mage' });
    session.dispatch({ type: 'START_WAVE' });
    while (session.getSnapshot().phase !== 'defeat') session.advance(1 / framesPerSecond);
    const { elapsedSeconds, enemyScore, gold } = session.getSnapshot();
    return { elapsedSeconds, enemyScore, gold };
  };

  it('does not change the result on slow or fast screens, or at 2x', () => {
    const normal = play(60, 1);
    expect(play(30, 1)).toEqual(normal);
    expect(play(120, 1)).toEqual(normal);
    expect(play(60, 2)).toEqual(normal);
    expect(play(20, 2)).toEqual(normal);
  });
});

describe('worst-case battle', () => {
  /** Every pad has a tower and the enemy limit is reached. */
  const createWorstCase = () => {
    const level = structuredClone(content.levels[4]!);
    level.startingGold = 100_000;
    level.startingLives = 100_000;
    level.waves = [
      {
        ...level.waves[0]!,
        groups: [
          { ...level.waves[0]!.groups[0]!, enemyId: 'troll', count: 400, intervalSeconds: 0.05 },
        ],
      },
    ];
    const engine = new GameEngine(level, content);
    level.buildPads.forEach((pad, index) => {
      const towerDefinitionId = content.towers[index % content.towers.length]!.id;
      engine.dispatch({ type: 'BUILD_TOWER', padId: pad.id, towerDefinitionId });
    });
    engine.dispatch({ type: 'START_WAVE' });
    return engine;
  };

  it('stays within its limits and well inside a frame', () => {
    const engine = createWorstCase();
    for (let step = 0; step < 60 * 12; step++) engine.tick(FIXED_STEP_SECONDS);
    expect(engine.getSnapshot().enemies).toHaveLength(MAX_ACTIVE_ENEMIES);

    const times: number[] = [];
    for (let frame = 0; frame < 600; frame++) {
      const start = performance.now();
      engine.tick(FIXED_STEP_SECONDS);
      engine.tick(FIXED_STEP_SECONDS);
      engine.getSnapshot();
      engine.drainEvents();
      times.push(performance.now() - start);
    }
    times.sort((a, b) => a - b);
    const median = times[300]!;
    if (process.env.SHOW_BALANCE) {
      process.stdout.write(`worst case at 2x: median ${median} ms, p99 ${times[593]} ms\n`);
    }
    // A 60 fps frame lasts 16.7 ms. Phones are several times slower than a computer.
    expect(median).toBeLessThan(2);
  });
});
