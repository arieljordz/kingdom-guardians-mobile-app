import { getCatalog } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import type { GameEvent } from '@/engine/events';
import { GameEngine } from '@/engine/GameEngine';
import { FIXED_STEP_SECONDS, GameLoop, MAX_STEPS_PER_FRAME } from '@/engine/GameLoop';
import { createRoute, locateOnRoute } from '@/engine/math/route';
import { MAX_ACTIVE_ENEMIES } from '@/engine/systems/waveSystem';

const { levels, enemies } = getCatalog();
const baseLevel = levels[0]!;
const GOBLIN_SPEED = 95;

type Wave = LevelDefinition['waves'][number];

function wave(id: string, count: number, intervalSeconds = 1, countdownSeconds = 5): Wave {
  return {
    id,
    countdownSeconds,
    groups: [{ enemyId: 'goblin', pathId: 'lane', count, intervalSeconds, delaySeconds: 0 }],
  };
}

/** A straight 1600-unit lane. A goblin crosses it in about 16.8 seconds. */
function makeEngine(waves: Wave[], startingLives = 20): GameEngine {
  const level: LevelDefinition = {
    ...baseLevel,
    startingLives,
    paths: [
      {
        id: 'lane',
        movementClass: 'ground',
        waypoints: [
          { x: 0, y: 0.5 },
          { x: 1, y: 0.5 },
        ],
      },
    ],
    waves,
  };
  return new GameEngine(level, enemies);
}

function run(engine: GameEngine, seconds: number): GameEvent[] {
  const steps = Math.round(seconds / FIXED_STEP_SECONDS);
  for (let step = 0; step < steps; step++) engine.tick(FIXED_STEP_SECONDS);
  return engine.drainEvents();
}

const count = (events: GameEvent[], type: GameEvent['type']) =>
  events.filter((event) => event.type === type).length;

describe('route', () => {
  const route = createRoute([
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 50 },
    { x: 200, y: 50 },
  ]);

  it('visits waypoints in order', () => {
    expect(locateOnRoute(route, 50)).toEqual({ waypointIndex: 1, position: { x: 50, y: 0 } });
    expect(locateOnRoute(route, 120)).toEqual({ waypointIndex: 2, position: { x: 100, y: 20 } });
  });

  it('crosses several waypoints in one move', () => {
    expect(locateOnRoute(route, 200)).toEqual({ waypointIndex: 3, position: { x: 150, y: 50 } });
  });

  it('stops at the end', () => {
    expect(locateOnRoute(route, 999).position).toEqual({ x: 200, y: 50 });
  });
});

describe('waves', () => {
  it('waits for the player to start wave 1', () => {
    const engine = makeEngine([wave('w1', 1)]);
    expect(run(engine, 30)).toEqual([]);
    expect(engine.getSnapshot()).toMatchObject({ phase: 'ready', elapsedSeconds: 0 });
  });

  it('spawns the configured count at the configured interval', () => {
    const engine = makeEngine([wave('w1', 3, 2)]);
    engine.dispatch({ type: 'START_WAVE' });
    expect(count(run(engine, 1.9), 'EnemySpawned')).toBe(1);
    expect(count(run(engine, 0.2), 'EnemySpawned')).toBe(1);
    expect(count(run(engine, 10), 'EnemySpawned')).toBe(1);
  });

  it('starts groups after the previous group plus its delay', () => {
    const twoGroups = wave('w1', 2, 1);
    twoGroups.groups.push({ ...twoGroups.groups[0]!, enemyId: 'skeleton', delaySeconds: 3 });
    const engine = makeEngine([twoGroups]);
    engine.dispatch({ type: 'START_WAVE' });
    expect(count(run(engine, 3.9), 'EnemySpawned')).toBe(2);
    expect(run(engine, 0.2)).toEqual([
      { type: 'EnemySpawned', enemyId: 'enemy-3', definitionId: 'skeleton' },
    ]);
  });

  it('does not complete while an enemy remains, then counts down to the next wave', () => {
    const engine = makeEngine([wave('w1', 1), wave('w2', 1)]);
    engine.dispatch({ type: 'START_WAVE' });
    expect(count(run(engine, 16), 'WaveCompleted')).toBe(0);
    expect(count(run(engine, 1), 'WaveCompleted')).toBe(1);
    expect(engine.getSnapshot()).toMatchObject({ waveStatus: 'countdown', waveNumber: 2 });
    expect(count(run(engine, 4.5), 'WaveStarted')).toBe(0);
    expect(count(run(engine, 0.6), 'WaveStarted')).toBe(1);
  });

  it('lets the player skip the countdown', () => {
    const engine = makeEngine([wave('w1', 1), wave('w2', 1, 1, 60)]);
    engine.dispatch({ type: 'START_WAVE' });
    run(engine, 17);
    engine.dispatch({ type: 'START_WAVE' });
    expect(count(run(engine, 0.1), 'WaveStarted')).toBe(1);
  });

  it('ignores repeated start commands', () => {
    const engine = makeEngine([wave('w1', 2), wave('w2', 1)]);
    engine.dispatch({ type: 'START_WAVE' });
    engine.dispatch({ type: 'START_WAVE' });
    const events = run(engine, 0.5);
    engine.dispatch({ type: 'START_WAVE' });
    events.push(...run(engine, 2));
    expect(count(events, 'WaveStarted')).toBe(1);
    expect(count(events, 'EnemySpawned')).toBe(2);
  });

  it('holds spawns at the active enemy limit without losing any', () => {
    const total = MAX_ACTIVE_ENEMIES + 20;
    const engine = makeEngine([wave('w1', total, 0.01)], 1000);
    engine.dispatch({ type: 'START_WAVE' });
    const events = run(engine, 10);
    expect(engine.getSnapshot().enemies).toHaveLength(MAX_ACTIVE_ENEMIES);
    expect(engine.getSnapshot().enemiesRemaining).toBe(total);
    events.push(...run(engine, 40));
    expect(count(events, 'EnemySpawned')).toBe(total);
    expect(count(events, 'EnemyEscaped')).toBe(total);
  });
});

describe('leaks and outcomes', () => {
  it('takes leak damage once per enemy and wins after the last wave', () => {
    const engine = makeEngine([wave('w1', 2)]);
    engine.dispatch({ type: 'START_WAVE' });
    const events = run(engine, 60);
    expect(count(events, 'EnemyEscaped')).toBe(2);
    expect(count(events, 'LevelWon')).toBe(1);
    expect(engine.getSnapshot()).toMatchObject({ phase: 'victory', lives: 18 });
  });

  it('loses once at zero lives and then stops', () => {
    const engine = makeEngine([wave('w1', 5, 0.1)], 2);
    engine.dispatch({ type: 'START_WAVE' });
    const events = run(engine, 60);
    expect(count(events, 'LevelLost')).toBe(1);
    expect(count(events, 'LevelWon')).toBe(0);
    expect(engine.getSnapshot()).toMatchObject({ phase: 'defeat', lives: 0 });
    expect(engine.dispatch({ type: 'START_WAVE' })).toBe(false);
  });

  it('prefers defeat when the last enemy takes the last life', () => {
    const engine = makeEngine([wave('w1', 1)], 1);
    engine.dispatch({ type: 'START_WAVE' });
    const events = run(engine, 20);
    expect(count(events, 'LevelLost')).toBe(1);
    expect(count(events, 'LevelWon')).toBe(0);
  });
});

describe('pause, speed and timing', () => {
  const started = () => {
    const engine = makeEngine([wave('w1', 5, 1)]);
    engine.dispatch({ type: 'START_WAVE' });
    return { engine, loop: new GameLoop(engine) };
  };

  const play = (loop: GameLoop, seconds: number) => {
    for (let frame = 0; frame < Math.round(seconds * 60); frame++) loop.advance(1 / 60);
  };

  it('freezes while paused and resumes without duplicate spawns', () => {
    const { engine, loop } = started();
    play(loop, 1.5);
    engine.dispatch({ type: 'PAUSE' });
    const before = engine.getSnapshot();
    play(loop, 10);
    expect(engine.getSnapshot()).toEqual(before);
    expect(engine.dispatch({ type: 'START_WAVE' })).toBe(false);

    engine.dispatch({ type: 'RESUME' });
    play(loop, 8);
    expect(count(engine.drainEvents(), 'EnemySpawned')).toBe(5);
  });

  it('covers twice the simulation time at 2x with the same result', () => {
    const normal = started();
    const fast = started();
    fast.engine.dispatch({ type: 'SET_SPEED', speed: 2 });
    play(normal.loop, 6);
    play(fast.loop, 3);
    expect(fast.engine.drainEvents()).toEqual(normal.engine.drainEvents());
    const [a, b] = [normal.engine.getSnapshot(), fast.engine.getSnapshot()];
    expect(Math.abs(a.elapsedSeconds - b.elapsedSeconds)).toBeLessThan(0.05);
    expect(b.enemies[0]!.position.x).toBeCloseTo(b.elapsedSeconds * GOBLIN_SPEED, 0);
  });

  it('caps long frames and ignores bad deltas', () => {
    const { engine, loop } = started();
    engine.dispatch({ type: 'SET_SPEED', speed: 2 });
    expect(loop.advance(60)).toBeLessThanOrEqual(MAX_STEPS_PER_FRAME);
    loop.reset();
    expect(loop.advance(0)).toBe(0);
    expect(loop.advance(-5)).toBe(0);
  });

  it('is deterministic for the bundled level', () => {
    const playLevel = () => {
      const engine = new GameEngine(baseLevel, enemies);
      engine.dispatch({ type: 'START_WAVE' });
      return { events: run(engine, 120), snapshot: engine.getSnapshot() };
    };
    const first = playLevel();
    expect(first.events.length).toBeGreaterThan(0);
    expect(playLevel()).toEqual(first);
  });
});
