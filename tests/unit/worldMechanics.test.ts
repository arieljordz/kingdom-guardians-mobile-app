import { getCatalog } from '@/content';
import type { HazardDefinition, LevelDefinition } from '@/content/schemas/level';
import type { GameEvent } from '@/engine/events';
import { GameEngine } from '@/engine/GameEngine';
import { FIXED_STEP_SECONDS } from '@/engine/GameLoop';

const content = getCatalog();
const baseLevel = content.levels[0]!;

const gale: HazardDefinition = {
  id: 'gale',
  name: 'Icy Gale',
  position: { x: 0.5, y: 0.35 },
  radius: 200,
  cooldownSeconds: 5,
  warningSeconds: 2,
  freezeSeconds: 3,
};

/** A straight road at y=450. One pad stands in the reach of the gale, and the other does not. */
function makeEngine(enemyId: string, overrides: Partial<LevelDefinition> = {}): GameEngine {
  return new GameEngine(
    {
      ...baseLevel,
      startingGold: 1000,
      startingLives: 100,
      hero: { heroId: 'sir-aldric', startPosition: { x: 0.5, y: 0.9 }, canMove: true },
      paths: [
        {
          id: 'road',
          movementClass: 'ground',
          waypoints: [
            { x: 0, y: 0.5 },
            { x: 1, y: 0.5 },
          ],
        },
      ],
      buildPads: [
        { id: 'pad-in', position: { x: 0.5, y: 0.35 } },
        { id: 'pad-out', position: { x: 0.9, y: 0.35 } },
      ],
      waves: ['wave-1', 'wave-2'].map((id) => ({
        id,
        countdownSeconds: 30,
        groups: [{ enemyId, pathId: 'road', count: 1, intervalSeconds: 1, delaySeconds: 0 }],
      })),
      ...overrides,
    },
    content,
  );
}

function run(engine: GameEngine, seconds: number): GameEvent[] {
  const steps = Math.round(seconds / FIXED_STEP_SECONDS);
  for (let step = 0; step < steps; step++) engine.tick(FIXED_STEP_SECONDS);
  return engine.drainEvents();
}

const count = (events: GameEvent[], type: GameEvent['type']) =>
  events.filter((event) => event.type === type).length;

describe('burrowing', () => {
  const { surfaceSeconds, undergroundSeconds } = content.enemies.find(
    ({ id }) => id === 'burrower',
  )!.burrow!;

  it('takes turns above and below the ground without stopping', () => {
    const engine = makeEngine('burrower');
    engine.dispatch({ type: 'START_WAVE' });
    run(engine, surfaceSeconds - 0.5);
    const [before] = engine.getSnapshot().enemies;
    expect(before!.isUnderground).toBe(false);
    run(engine, 1);
    expect(engine.getSnapshot().enemies[0]!.isUnderground).toBe(true);
    run(engine, undergroundSeconds);
    const [after] = engine.getSnapshot().enemies;
    expect(after!.isUnderground).toBe(false);
    expect(after!.position.x).toBeGreaterThan(before!.position.x + 100);
  });

  it('protects from towers and from the hero', () => {
    // Everything is within reach of the start of the road.
    const engine = makeEngine('burrower', {
      hero: { heroId: 'sir-aldric', startPosition: { x: 0.2, y: 0.5 }, canMove: true },
      buildPads: [{ id: 'pad-in', position: { x: 0.2, y: 0.35 } }],
    });
    engine.dispatch({ type: 'BUILD_TOWER', padId: 'pad-in', towerDefinitionId: 'archer' });
    engine.dispatch({ type: 'START_WAVE' });
    let undergroundSteps = 0;
    for (let step = 0; step < 60 * 8; step++) {
      const before = engine.getSnapshot().enemies[0];
      engine.tick(FIXED_STEP_SECONDS);
      const events = engine.drainEvents();
      const after = engine.getSnapshot().enemies[0];
      if (!before?.isUnderground || !after?.isUnderground) continue;
      undergroundSteps++;
      expect(after.healthFraction).toBe(before.healthFraction);
      expect(count(events, 'TowerFired') + count(events, 'HeroAttacked')).toBe(0);
    }
    expect(undergroundSteps).toBeGreaterThan(60);
    expect(engine.getSnapshot().enemies[0]?.healthFraction ?? 0).toBeLessThan(1);
  });

  it('waits while Shield Wall holds the enemy', () => {
    const engine = makeEngine('burrower', {
      hero: { heroId: 'sir-aldric', startPosition: { x: 0.15, y: 0.55 }, canMove: true },
    });
    engine.dispatch({ type: 'START_WAVE' });
    run(engine, surfaceSeconds - 0.5);
    engine.dispatch({ type: 'ACTIVATE_HERO_ABILITY', abilityId: 'shield-wall' });
    run(engine, 1.5);
    expect(engine.getSnapshot().enemies[0]).toMatchObject({ isHeld: true, isUnderground: false });
  });
});

describe('slow immunity', () => {
  it.each([
    ['ice-golem', false],
    ['troll', true],
  ])('decides whether frost slows the %s', (enemyId, isSlowed) => {
    const engine = makeEngine(enemyId, {
      buildPads: [{ id: 'pad-in', position: { x: 0.1, y: 0.35 } }],
    });
    engine.dispatch({ type: 'BUILD_TOWER', padId: 'pad-in', towerDefinitionId: 'frost' });
    engine.dispatch({ type: 'START_WAVE' });
    const wasSlowed = Array.from({ length: 50 }, () => {
      run(engine, 0.1);
      return engine.getSnapshot().enemies[0]!;
    });
    expect(wasSlowed.at(-1)!.healthFraction).toBeLessThan(1);
    expect(wasSlowed.some((enemy) => enemy.isSlowed)).toBe(isSlowed);
  });
});

describe('freezing weather', () => {
  const start = (hero = { x: 0.5, y: 0.9 }) => {
    const engine = makeEngine('troll', {
      hazards: [gale],
      hero: { heroId: 'sir-aldric', startPosition: hero, canMove: true },
    });
    for (const padId of ['pad-in', 'pad-out']) {
      engine.dispatch({ type: 'BUILD_TOWER', padId, towerDefinitionId: 'archer' });
    }
    return engine;
  };
  const getFrozen = (engine: GameEngine) => engine.getSnapshot().stunnedTowers.map(({ x }) => x);

  it('waits for the first wave', () => {
    const engine = start();
    expect(count(run(engine, 20), 'HazardWarning')).toBe(0);
    expect(engine.getSnapshot().hazards).toEqual([
      {
        id: 'gale',
        name: 'Icy Gale',
        position: { x: 800, y: 315 },
        radius: 200,
        warningProgress: null,
      },
    ]);
  });

  it('warns first, then freezes only the towers in its reach for its duration', () => {
    const engine = start();
    engine.dispatch({ type: 'START_WAVE' });
    expect(count(run(engine, 5.1), 'HazardWarning')).toBe(1);
    expect(getFrozen(engine)).toEqual([]);
    run(engine, 0.9);
    expect(engine.getSnapshot().hazards[0]!.warningProgress).toBeCloseTo(0.5, 1);
    expect(count(run(engine, 1.1), 'HazardStruck')).toBe(1);
    expect(getFrozen(engine)).toEqual([800]);
    run(engine, 3);
    expect(getFrozen(engine)).toEqual([]);
    // The next cycle starts after the strike.
    expect(count(run(engine, 2), 'HazardWarning')).toBe(1);
  });

  it('cannot freeze towers under Rally', () => {
    const engine = start({ x: 0.45, y: 0.4 });
    engine.dispatch({ type: 'START_WAVE' });
    run(engine, 6);
    engine.dispatch({ type: 'ACTIVATE_HERO_ABILITY', abilityId: 'rally' });
    expect(count(run(engine, 1.2), 'HazardStruck')).toBe(1);
    expect(getFrozen(engine)).toEqual([]);
  });

  it('stops while the game is paused', () => {
    const engine = start();
    engine.dispatch({ type: 'START_WAVE' });
    run(engine, 6);
    engine.dispatch({ type: 'PAUSE' });
    run(engine, 0.1);
    const { warningProgress } = engine.getSnapshot().hazards[0]!;
    expect(count(run(engine, 10), 'HazardStruck')).toBe(0);
    expect(engine.getSnapshot().hazards[0]!.warningProgress).toBe(warningProgress);
  });
});
