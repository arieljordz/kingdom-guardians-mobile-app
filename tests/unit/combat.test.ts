import { getCatalog } from '@/content';
import type { MovementClass } from '@/content/schemas/common';
import type { LevelDefinition } from '@/content/schemas/level';
import type { GameEvent } from '@/engine/events';
import { GameEngine } from '@/engine/GameEngine';
import { FIXED_STEP_SECONDS } from '@/engine/GameLoop';
import type { EnemyState, GameState, ProjectileState } from '@/engine/state';
import { applyDamage, applySlow, resolveDeaths } from '@/engine/systems/damageSystem';
import { updateProjectiles } from '@/engine/systems/projectileSystem';
import { selectTarget } from '@/engine/targeting';

const content = getCatalog();
const baseLevel = content.levels[0]!;

/** A straight ground lane and air lane at y=450, with pads 135 units above it. */
function makeEngine(enemyId: string, count = 1, overrides: Partial<LevelDefinition> = {}) {
  const lane = (id: string, movementClass: MovementClass) => ({
    id,
    movementClass,
    waypoints: [
      { x: 0, y: 0.5 },
      { x: 1, y: 0.5 },
    ],
  });
  const isAir = content.enemies.find((enemy) => enemy.id === enemyId)?.movementClass === 'air';
  const engine = new GameEngine(
    {
      ...baseLevel,
      startingGold: 1000,
      paths: [lane('ground-lane', 'ground'), lane('air-lane', 'air')],
      buildPads: [
        { id: 'pad-a', position: { x: 0.5, y: 0.35 } },
        { id: 'pad-b', position: { x: 0.6, y: 0.35 }, allowedTowerIds: ['mage'] },
      ],
      waves: [
        {
          id: 'w1',
          countdownSeconds: 0,
          groups: [
            {
              enemyId,
              pathId: isAir ? 'air-lane' : 'ground-lane',
              count,
              intervalSeconds: 0.5,
              delaySeconds: 0,
            },
          ],
        },
      ],
      ...overrides,
    },
    content,
  );
  return engine;
}

function run(engine: GameEngine, seconds: number): GameEvent[] {
  const steps = Math.round(seconds / FIXED_STEP_SECONDS);
  for (let step = 0; step < steps; step++) engine.tick(FIXED_STEP_SECONDS);
  return engine.drainEvents();
}

function build(engine: GameEngine, padId: string, towerDefinitionId: string): GameEvent[] {
  engine.dispatch({ type: 'BUILD_TOWER', padId, towerDefinitionId });
  return run(engine, FIXED_STEP_SECONDS);
}

const ofType = <T extends GameEvent['type']>(events: GameEvent[], type: T) =>
  events.filter((event): event is Extract<GameEvent, { type: T }> => event.type === type);

function makeEnemy(id: string, changes: Partial<EnemyState> = {}): EnemyState {
  return {
    id,
    definitionId: 'goblin',
    pathId: 'lane',
    routeLength: 1000,
    movementClass: 'ground',
    resistances: { physical: 0, magic: 0, explosive: 0 },
    speed: 50,
    leakDamage: 1,
    goldReward: 10,
    maxHealth: 100,
    health: 100,
    waypointIndex: 1,
    distanceTravelled: 0,
    position: { x: 0, y: 0 },
    slow: null,
    isBoss: false,
    contactAttack: undefined,
    heldSeconds: 0,
    contactCooldownSeconds: 0,
    special: undefined,
    specialCooldownSeconds: 0,
    windupSeconds: 0,
    isImmuneToSlow: false,
    burrow: undefined,
    isUnderground: false,
    burrowSeconds: 0,
    ...changes,
  };
}

function makeState(enemies: EnemyState[], projectiles: ProjectileState[] = []): GameState {
  return {
    phase: 'playing',
    elapsedSeconds: 0,
    gold: 0,
    lives: 20,
    enemyScore: 0,
    wave: { status: 'active', index: 0, countdownSeconds: 0, elapsedSeconds: 0, spawnedCount: 0 },
    enemies: new Map(enemies.map((enemy) => [enemy.id, enemy])),
    hero: {
      health: 300,
      position: { x: 0, y: 0 },
      destination: null,
      attackCooldownSeconds: 0,
      respawnSeconds: 0,
      abilityCooldowns: new Map(),
    },
    towers: new Map(),
    projectiles: new Map(projectiles.map((projectile) => [projectile.id, projectile])),
    hazards: [],
    nextEnemyNumber: 1,
    nextTowerNumber: 1,
    nextProjectileNumber: 1,
  };
}

describe('building', () => {
  it('builds before wave 1 and takes the cost once', () => {
    const engine = makeEngine('goblin');
    const events = build(engine, 'pad-a', 'archer');
    expect(ofType(events, 'TowerBuilt')).toHaveLength(1);
    expect(ofType(events, 'GoldChanged')).toEqual([{ type: 'GoldChanged', gold: 900 }]);
    expect(engine.getSnapshot().towers).toMatchObject([
      { definitionId: 'archer', padId: 'pad-a', level: 1, targeting: 'first' },
    ]);
  });

  it.each([
    ['nowhere', 'archer', 'unknown-pad'],
    ['pad-a', 'laser', 'unknown-tower'],
    ['pad-b', 'archer', 'tower-not-allowed'],
  ])('rejects %s with %s as %s', (padId, towerId, problem) => {
    const engine = makeEngine('goblin');
    expect(build(engine, padId, towerId)).toEqual([{ type: 'BuildRejected', padId, problem }]);
    expect(engine.getSnapshot()).toMatchObject({ gold: 1000, towers: [] });
  });

  it('rejects an occupied pad, even within one tick', () => {
    const engine = makeEngine('goblin');
    engine.dispatch({ type: 'BUILD_TOWER', padId: 'pad-a', towerDefinitionId: 'archer' });
    const events = build(engine, 'pad-a', 'mage');
    expect(ofType(events, 'BuildRejected')[0]?.problem).toBe('pad-occupied');
    expect(engine.getSnapshot().gold).toBe(900);
    expect(engine.getSnapshot().towers).toHaveLength(1);
  });

  it('rejects a tower the player cannot afford and allows an exact price', () => {
    const poor = makeEngine('goblin', 1, { startingGold: 99 });
    expect(ofType(build(poor, 'pad-a', 'archer'), 'BuildRejected')[0]?.problem).toBe(
      'not-enough-gold',
    );
    expect(poor.getSnapshot()).toMatchObject({ gold: 99, towers: [] });

    const exact = makeEngine('goblin', 1, { startingGold: 100 });
    build(exact, 'pad-a', 'archer');
    expect(exact.getSnapshot().gold).toBe(0);
  });

  it('refuses to build while paused', () => {
    const engine = makeEngine('goblin');
    engine.dispatch({ type: 'PAUSE' });
    expect(
      engine.dispatch({ type: 'BUILD_TOWER', padId: 'pad-a', towerDefinitionId: 'archer' }),
    ).toBe(false);
  });
});

describe('target selection', () => {
  const area = {
    center: { x: 0, y: 0 },
    radius: 100,
    movementClasses: ['ground'] as MovementClass[],
  };
  const enemies = [
    makeEnemy('a', { distanceTravelled: 300, health: 50, position: { x: 80, y: 0 } }),
    makeEnemy('b', { distanceTravelled: 500, health: 70, position: { x: 50, y: 0 } }),
    makeEnemy('c', { distanceTravelled: 100, health: 90, position: { x: 60, y: 0 } }),
    makeEnemy('d', { distanceTravelled: 200, health: 60, position: { x: 10, y: 0 } }),
  ];

  it.each([
    ['first', 'b'],
    ['last', 'c'],
    ['strongest', 'c'],
    ['closest', 'd'],
  ] as const)('%s picks %s', (policy, expected) => {
    expect(selectTarget(enemies, area, policy)?.id).toBe(expected);
  });

  it('breaks ties by spawn order', () => {
    const twins = [makeEnemy('enemy-2'), makeEnemy('enemy-10')];
    expect(selectTarget(twins, area, 'strongest')?.id).toBe('enemy-2');
  });

  it('ignores dead, out-of-range and wrong-class enemies, and includes the range edge', () => {
    const invalid = [
      makeEnemy('dead', { health: 0 }),
      makeEnemy('far', { position: { x: 100.1, y: 0 } }),
      makeEnemy('air', { movementClass: 'air' }),
    ];
    expect(selectTarget(invalid, area, 'first')).toBeNull();
    const edge = makeEnemy('edge', { position: { x: 100, y: 0 } });
    expect(selectTarget([...invalid, edge], area, 'first')?.id).toBe('edge');
  });
});

describe('damage and slow', () => {
  const ignore = () => undefined;

  it('applies resistance by damage type, and true damage ignores it', () => {
    const resistances = { physical: 0.3, magic: 0, explosive: 0.1 };
    const remaining = (type: 'physical' | 'magic' | 'explosive' | 'true') => {
      const enemy = makeEnemy('orc', { resistances });
      applyDamage(enemy, 50, type, ignore);
      return enemy.health;
    };
    expect(remaining('physical')).toBeCloseTo(65);
    expect(remaining('magic')).toBeCloseTo(50);
    expect(remaining('explosive')).toBeCloseTo(55);
    expect(remaining('true')).toBeCloseTo(50);
  });

  it('pays one reward despite simultaneous hits', () => {
    const enemy = makeEnemy('a', { health: 10 });
    const state = makeState([enemy]);
    const events: GameEvent[] = [];
    const emit = (event: GameEvent) => events.push(event);
    applyDamage(enemy, 50, 'physical', emit);
    applyDamage(enemy, 50, 'physical', emit);
    resolveDeaths(state, emit);
    resolveDeaths(state, emit);
    expect(enemy.health).toBe(0);
    expect(ofType(events, 'EnemyDamaged')).toHaveLength(1);
    expect(ofType(events, 'EnemyDefeated')).toHaveLength(1);
    expect(state.gold).toBe(10);
  });

  it('keeps the stronger slow and refreshes equal ones', () => {
    const enemy = makeEnemy('a');
    applySlow(enemy, { fraction: 0.4, durationSeconds: 2 });
    applySlow(enemy, { fraction: 0.3, durationSeconds: 9 });
    expect(enemy.slow).toEqual({ fraction: 0.4, remainingSeconds: 2 });
    enemy.slow!.remainingSeconds = 0.5;
    applySlow(enemy, { fraction: 0.4, durationSeconds: 2 });
    expect(enemy.slow).toEqual({ fraction: 0.4, remainingSeconds: 2 });
  });
});

describe('projectiles', () => {
  const shot = (changes: Partial<ProjectileState> = {}): ProjectileState => ({
    id: 'projectile-1',
    towerDefinitionId: 'archer',
    speed: 100,
    damage: 20,
    damageType: 'physical',
    targets: ['ground'],
    targetId: 'a',
    position: { x: 0, y: 0 },
    destination: { x: 100, y: 0 },
    ...changes,
  });
  const fly = (state: GameState, seconds: number) => {
    const events: GameEvent[] = [];
    for (let step = 0; step < seconds * 10; step++) {
      updateProjectiles(state, 0.1, (event) => events.push(event));
    }
    return events;
  };

  it('follows a moving target and hits only that target', () => {
    const target = makeEnemy('a', { position: { x: 0, y: 100 } });
    const bystander = makeEnemy('b', { position: { x: 0, y: 100 } });
    const state = makeState([target, bystander], [shot()]);
    expect(fly(state, 0.5)).toEqual([]);
    fly(state, 1);
    expect([target.health, bystander.health]).toEqual([80, 100]);
    expect(state.projectiles.size).toBe(0);
  });

  it('misses with a single-target shot when the target is gone', () => {
    const bystander = makeEnemy('b', { position: { x: 100, y: 0 } });
    const state = makeState([bystander], [shot()]);
    expect(fly(state, 2)).toEqual([]);
    expect(state.projectiles.size).toBe(0);
  });

  it('still explodes at the last position, hitting only valid targets in the radius', () => {
    const near = makeEnemy('near', { position: { x: 130, y: 0 } });
    const far = makeEnemy('far', { position: { x: 180, y: 0 } });
    const air = makeEnemy('air', { position: { x: 100, y: 0 }, movementClass: 'air' });
    const state = makeState([near, far, air], [shot({ areaRadius: 60 })]);
    fly(state, 2);
    expect([near.health, far.health, air.health]).toEqual([80, 100, 100]);
  });
});

describe('towers in play', () => {
  it('defeats enemies and pays for them', () => {
    const engine = makeEngine('goblin', 2);
    build(engine, 'pad-a', 'archer');
    build(engine, 'pad-b', 'mage');
    engine.dispatch({ type: 'START_WAVE' });
    const events = run(engine, 20);
    expect(ofType(events, 'EnemyDefeated')).toHaveLength(2);
    expect(ofType(events, 'LevelWon')).toHaveLength(1);
    expect(engine.getSnapshot()).toMatchObject({ gold: 766, lives: 20, enemies: [] });
  });

  it('fires at its cooldown and never at enemies out of range', () => {
    const engine = makeEngine('troll');
    build(engine, 'pad-a', 'archer');
    engine.dispatch({ type: 'START_WAVE' });
    // The troll needs about 16.5 seconds to come within range of the pad.
    expect(ofType(run(engine, 16), 'TowerFired')).toHaveLength(0);
    run(engine, 1);
    const shots = ofType(run(engine, 4), 'TowerFired').length;
    expect(shots).toBe(5);
  });

  it.each([
    ['archer', true],
    ['mage', true],
    ['frost', true],
    ['cannon', false],
  ])('%s hits air units: %s', (towerId, hitsAir) => {
    const engine = makeEngine('flying-monster');
    build(engine, 'pad-a', towerId);
    engine.dispatch({ type: 'START_WAVE' });
    expect(ofType(run(engine, 21), 'TowerFired').length > 0).toBe(hitsAir);
  });

  it('delays enemies with frost, and the slow wears off', () => {
    const escapeTime = (towerId: string | null) => {
      const engine = makeEngine('troll');
      if (towerId) build(engine, 'pad-a', towerId);
      engine.dispatch({ type: 'START_WAVE' });
      run(engine, 60);
      return engine.getSnapshot();
    };
    const plain = escapeTime(null);
    const slowed = escapeTime('frost');
    expect(plain.lives).toBe(17);
    expect(slowed.elapsedSeconds).toBeGreaterThan(plain.elapsedSeconds + 2);
    expect(slowed.lives).toBe(17);
  });

  it('changes targeting on request', () => {
    const engine = makeEngine('goblin');
    build(engine, 'pad-a', 'archer');
    engine.dispatch({ type: 'SET_TOWER_TARGETING', towerId: 'tower-1', targeting: 'strongest' });
    run(engine, 0.1);
    expect(engine.getSnapshot().towers[0]?.targeting).toBe('strongest');
  });
});

describe('level 1', () => {
  it('can be won with starting gold and simple tower choices', () => {
    const engine = new GameEngine(baseLevel, content);
    const plan = ['pad-2', 'pad-4', 'pad-1', 'pad-5', 'pad-3', 'pad-6'];
    engine.dispatch({ type: 'START_WAVE' });
    for (let second = 0; second < 240; second++) {
      const { towers, gold } = engine.getSnapshot();
      const padId = plan[towers.length];
      if (padId && gold >= 100) {
        engine.dispatch({ type: 'BUILD_TOWER', padId, towerDefinitionId: 'archer' });
      }
      run(engine, 1);
    }
    expect(engine.getSnapshot().phase).toBe('victory');
  });

  it('is lost without towers', () => {
    const engine = new GameEngine(baseLevel, content);
    engine.dispatch({ type: 'START_WAVE' });
    run(engine, 240);
    expect(engine.getSnapshot().phase).toBe('defeat');
  });
});
