import { GameSession } from '@/application/GameSession';
import { getCatalog } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import type { GameCommand } from '@/engine/commands';
import type { GameEvent } from '@/engine/events';
import { GameEngine } from '@/engine/GameEngine';
import { FIXED_STEP_SECONDS } from '@/engine/GameLoop';
import type { GameSnapshot } from '@/engine/snapshot';
import { MAX_ACTIVE_PROJECTILES } from '@/engine/systems/towerSystem';
import { MAX_ACTIVE_ENEMIES } from '@/engine/systems/waveSystem';

import { createRandom } from '../support/random';

const content = getCatalog();
const GAMES_PER_LEVEL = 6;
const MAX_FRAMES = 60 * 60 * 12;
const MAP = { width: 1600, height: 900 };

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)]!;
}

/** Any command, including ones that make no sense at the moment. */
function randomCommand(level: LevelDefinition, battle: GameSnapshot, random: () => number) {
  const towerId = battle.towers.length > 0 ? pick(battle.towers, random).id : 'no-such-tower';
  const commands: GameCommand[] = [
    { type: 'START_WAVE' },
    {
      type: 'BUILD_TOWER',
      padId: pick(level.buildPads, random).id,
      towerDefinitionId: pick(content.towers, random).id,
    },
    {
      type: 'BUILD_TOWER',
      padId: pick(level.buildPads, random).id,
      towerDefinitionId: pick(content.towers, random).id,
    },
    { type: 'UPGRADE_TOWER', towerId },
    { type: 'UPGRADE_TOWER', towerId },
    { type: 'SELL_TOWER', towerId },
    {
      type: 'MOVE_HERO',
      destination: { x: random() * 2000 - 200, y: random() * 1300 - 200 },
    },
    { type: 'ACTIVATE_HERO_ABILITY', abilityId: pick(['shield-wall', 'rally'], random) },
    { type: 'SET_SPEED', speed: random() < 0.5 ? 1 : 2 },
    { type: 'PAUSE' },
  ];
  return pick(commands, random);
}

function expectValidBattle(battle: GameSnapshot, startingLives: number) {
  const problems: string[] = [];
  const check = (isValid: boolean, problem: string) => isValid || problems.push(problem);
  const isOnMap = ({ x, y }: { x: number; y: number }) =>
    x >= 0 && x <= MAP.width && y >= 0 && y <= MAP.height;

  check(Number.isInteger(battle.gold) && battle.gold >= 0, `gold ${battle.gold}`);
  check(battle.lives >= 0 && battle.lives <= startingLives, `lives ${battle.lives}`);
  check(battle.enemies.length <= MAX_ACTIVE_ENEMIES, 'too many enemies');
  check(battle.projectiles.length <= MAX_ACTIVE_PROJECTILES, 'too many projectiles');
  check(isOnMap(battle.hero.position), 'hero left the map');
  check(
    battle.hero.health >= 0 && battle.hero.health <= battle.hero.maxHealth,
    `hero health ${battle.hero.health}`,
  );
  check(
    new Set(battle.towers.map((tower) => tower.padId)).size === battle.towers.length,
    'two towers on one pad',
  );
  for (const { healthFraction, position } of battle.enemies) {
    check(healthFraction > 0 && healthFraction <= 1, `enemy health ${healthFraction}`);
    check(Number.isFinite(position.x) && Number.isFinite(position.y), 'enemy position');
  }
  for (const { position } of battle.projectiles) {
    check(Number.isFinite(position.x) && Number.isFinite(position.y), 'projectile position');
  }
  expect(problems).toEqual([]);
}

/** Taps randomly, with uneven frames and interruptions, until the level ends. */
function playRandomly(level: LevelDefinition, seed: number) {
  const random = createRandom(seed);
  const session = new GameSession(level);
  const endings: GameEvent[] = [];
  const defeated = new Set<string>();
  let results = 0;

  for (let frame = 0; frame < MAX_FRAMES && results === 0; frame++) {
    const before = session.getSnapshot();
    if (before.isPaused) session.dispatch({ type: 'RESUME' });
    if (random() < 0.05) session.dispatch(randomCommand(level, before, random));
    if (random() < 0.001) session.suspend();
    const { snapshot, events } = session.advance(random() < 0.02 ? 3 : random() / 20);
    if (frame % 20 === 0) expectValidBattle(snapshot, level.startingLives);
    for (const event of events) {
      if (event.type === 'LevelWon' || event.type === 'LevelLost') endings.push(event);
      if (event.type !== 'EnemyDefeated' && event.type !== 'EnemyEscaped') continue;
      expect(defeated.has(event.enemyId)).toBe(false);
      defeated.add(event.enemyId);
    }
    if (session.takeResult()) results++;
  }
  for (let frame = 0; frame < 60; frame++) session.advance(1 / 60);
  return { endings: endings.length, results, extraResult: session.takeResult() };
}

describe('random play', () => {
  it.each(content.levels.map((level) => [level.id, level] as const))(
    '%s always ends once and never breaks a rule',
    (_id, level) => {
      for (let seed = 1; seed <= GAMES_PER_LEVEL; seed++) {
        const outcome = { seed, ...playRandomly(level, seed) };
        expect(outcome).toEqual({ seed, endings: 1, results: 1, extraResult: null });
      }
    },
  );
});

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
