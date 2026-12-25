import { getCatalog } from '@/content';
import type { MovementClass } from '@/content/schemas/common';
import type { LevelDefinition } from '@/content/schemas/level';
import type { GameCommand } from '@/engine/commands';
import type { GameEvent } from '@/engine/events';
import { GameEngine } from '@/engine/GameEngine';
import { FIXED_STEP_SECONDS } from '@/engine/GameLoop';
import type { EnemyState, GameState } from '@/engine/state';
import { HERO_MAP_MARGIN } from '@/engine/systems/heroSystem';
import { updateSpecialAttacks } from '@/engine/systems/specialAttackSystem';

const content = getCatalog();
const baseLevel = content.levels[0]!;

interface Setup {
  enemyId?: string;
  count?: number;
  intervalSeconds?: number;
  /** Normalized; the lane runs along y=0.5. */
  heroAt?: { x: number; y: number };
  overrides?: Partial<LevelDefinition>;
}

function makeEngine({
  enemyId = 'goblin',
  count = 1,
  intervalSeconds = 0.5,
  heroAt = { x: 0.5, y: 0.9 },
  overrides = {},
}: Setup = {}): GameEngine {
  const lane = (id: string, movementClass: MovementClass) => ({
    id,
    movementClass,
    waypoints: [
      { x: 0, y: 0.5 },
      { x: 1, y: 0.5 },
    ],
  });
  const isAir = content.enemies.find((enemy) => enemy.id === enemyId)?.movementClass === 'air';
  return new GameEngine(
    {
      ...baseLevel,
      startingGold: 1000,
      startingLives: 100,
      hero: { heroId: 'sir-aldric', startPosition: heroAt, canMove: true },
      paths: [lane('ground-lane', 'ground'), lane('air-lane', 'air')],
      buildPads: [
        { id: 'pad-a', position: { x: 0.5, y: 0.35 } },
        { id: 'pad-b', position: { x: 0.9, y: 0.35 } },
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
              intervalSeconds,
              delaySeconds: 0,
            },
          ],
        },
      ],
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

function send(engine: GameEngine, ...commands: GameCommand[]): GameEvent[] {
  commands.forEach((command) => engine.dispatch(command));
  return run(engine, FIXED_STEP_SECONDS);
}

const ofType = <T extends GameEvent['type']>(events: GameEvent[], type: T) =>
  events.filter((event): event is Extract<GameEvent, { type: T }> => event.type === type);

const buildArcher = (padId = 'pad-a'): GameCommand => ({
  type: 'BUILD_TOWER',
  padId,
  towerDefinitionId: 'archer',
});
const upgrade: GameCommand = { type: 'UPGRADE_TOWER', towerId: 'tower-1' };
const sell: GameCommand = { type: 'SELL_TOWER', towerId: 'tower-1' };
const startWave: GameCommand = { type: 'START_WAVE' };
const shieldWall: GameCommand = { type: 'ACTIVATE_HERO_ABILITY', abilityId: 'shield-wall' };
const rally: GameCommand = { type: 'ACTIVATE_HERO_ABILITY', abilityId: 'rally' };

describe('tower upgrades', () => {
  it('shows the next level, then charges once and applies it', () => {
    const engine = makeEngine();
    send(engine, buildArcher());
    expect(engine.getSnapshot().towers[0]).toMatchObject({
      level: 1,
      damage: 12,
      upgrade: { cost: 80, damage: 18, range: 240, cooldownSeconds: 0.7 },
    });
    expect(ofType(send(engine, upgrade), 'TowerUpgraded')).toEqual([
      { type: 'TowerUpgraded', towerId: 'tower-1', level: 2 },
    ]);
    expect(engine.getSnapshot()).toMatchObject({ gold: 820, towers: [{ level: 2, damage: 18 }] });
  });

  it('stops at level 3 without charging', () => {
    const engine = makeEngine();
    send(engine, buildArcher(), upgrade, upgrade);
    const { gold } = engine.getSnapshot();
    expect(ofType(send(engine, upgrade), 'TowerRejected')[0]?.problem).toBe('max-level');
    expect(engine.getSnapshot()).toMatchObject({ gold, towers: [{ level: 3, upgrade: null }] });
  });

  it('rejects an upgrade the player cannot afford', () => {
    const engine = makeEngine({ overrides: { startingGold: 179 } });
    send(engine, buildArcher());
    expect(ofType(send(engine, upgrade), 'TowerRejected')[0]?.problem).toBe('not-enough-gold');
    expect(engine.getSnapshot()).toMatchObject({ gold: 79, towers: [{ level: 1 }] });
  });
});

describe('selling towers', () => {
  it('refunds 60% of everything spent and frees the pad', () => {
    const engine = makeEngine();
    send(engine, buildArcher(), upgrade);
    expect(engine.getSnapshot().towers[0]?.sellValue).toBe(108);
    send(engine, sell);
    expect(engine.getSnapshot()).toMatchObject({ gold: 1000 - 180 + 108, towers: [] });
    expect(ofType(send(engine, buildArcher()), 'TowerBuilt')).toHaveLength(1);
  });

  it('pays once when the same tower is sold twice', () => {
    const engine = makeEngine();
    send(engine, buildArcher());
    const events = send(engine, sell, sell);
    expect(ofType(events, 'TowerSold')).toHaveLength(1);
    expect(ofType(events, 'TowerRejected')[0]?.problem).toBe('unknown-tower');
    expect(engine.getSnapshot().gold).toBe(960);
  });
});

describe('hero movement', () => {
  it('walks to the destination at his speed and stops', () => {
    const engine = makeEngine({ heroAt: { x: 0.5, y: 0.5 } });
    engine.dispatch({ type: 'MOVE_HERO', destination: { x: 1060, y: 450 } });
    run(engine, 1);
    expect(engine.getSnapshot().hero.position.x).toBeCloseTo(930);
    run(engine, 5);
    expect(engine.getSnapshot().hero).toMatchObject({
      position: { x: 1060, y: 450 },
      destination: null,
    });
  });

  it('stays inside the map', () => {
    const engine = makeEngine();
    engine.dispatch({ type: 'MOVE_HERO', destination: { x: -500, y: 5000 } });
    run(engine, 20);
    expect(engine.getSnapshot().hero.position).toEqual({
      x: HERO_MAP_MARGIN,
      y: 900 - HERO_MAP_MARGIN,
    });
  });

  it('is refused when the level does not allow it or the position is invalid', () => {
    const fixed = makeEngine({
      overrides: {
        hero: { heroId: 'sir-aldric', startPosition: { x: 0.5, y: 0.9 }, canMove: false },
      },
    });
    const move = (x: number): GameCommand => ({ type: 'MOVE_HERO', destination: { x, y: 100 } });
    expect(ofType(send(fixed, move(100)), 'HeroRejected')[0]?.problem).toBe('hero-cannot-move');
    expect(ofType(send(makeEngine(), move(NaN)), 'HeroRejected')[0]?.problem).toBe(
      'invalid-position',
    );
  });
});

describe('hero combat', () => {
  it('attacks ground enemies in range at his cooldown', () => {
    const engine = makeEngine({ enemyId: 'troll', heroAt: { x: 0.1, y: 0.5 } });
    engine.dispatch(startWave);
    const attacks = ofType(run(engine, 8), 'HeroAttacked');
    // In range for about 3.2 seconds, attacking every 0.9 seconds.
    expect(attacks).toHaveLength(4);
  });

  it('ignores air units, which do not hurt him either', () => {
    const engine = makeEngine({ enemyId: 'flying-monster', heroAt: { x: 0.5, y: 0.5 } });
    engine.dispatch(startWave);
    const events = run(engine, 25);
    expect(ofType(events, 'HeroAttacked')).toHaveLength(0);
    expect(ofType(events, 'HeroDamaged')).toHaveLength(0);
  });

  it('takes contact damage without stopping enemies', () => {
    const escapeTime = (heroAt: { x: number; y: number }) => {
      const engine = makeEngine({ enemyId: 'troll', heroAt });
      engine.dispatch(startWave);
      const events = run(engine, 60);
      return { damage: ofType(events, 'HeroDamaged').length, snapshot: engine.getSnapshot() };
    };
    const near = escapeTime({ x: 0.5, y: 0.5 });
    const away = escapeTime({ x: 0.5, y: 0.9 });
    expect(near.damage).toBeGreaterThan(0);
    expect(away.damage).toBe(0);
    expect(near.snapshot.elapsedSeconds).toBeCloseTo(away.snapshot.elapsedSeconds);
  });

  it('is defeated once, cannot act, then respawns at the start with full health', () => {
    const engine = makeEngine({
      enemyId: 'troll',
      count: 12,
      intervalSeconds: 0.2,
      heroAt: { x: 0.1, y: 0.5 },
    });
    engine.dispatch(startWave);
    const events: GameEvent[] = [];
    while (engine.getSnapshot().hero.health > 0 && events.length < 5000) {
      events.push(...run(engine, 0.1));
    }
    expect(ofType(events, 'HeroDefeated')).toHaveLength(1);
    expect(engine.getSnapshot()).toMatchObject({ phase: 'playing' });

    const refused = send(engine, shieldWall, { type: 'MOVE_HERO', destination: { x: 9, y: 9 } });
    expect(ofType(refused, 'HeroRejected').map((event) => event.problem)).toEqual([
      'hero-defeated',
      'hero-defeated',
    ]);
    expect(ofType(run(engine, 14.5), 'HeroRespawned')).toHaveLength(0);
    expect(ofType(run(engine, 0.6), 'HeroRespawned')).toHaveLength(1);
    expect(engine.getSnapshot().hero).toMatchObject({ position: { x: 160, y: 450 } });
  });
});

describe('Shield Wall', () => {
  /** Runs until the first enemy is close to the hero at x=160, then uses the ability. */
  const useNear = (enemyId: string) => {
    const engine = makeEngine({ enemyId, heroAt: { x: 0.1, y: 0.6 } });
    engine.dispatch(startWave);
    while ((engine.getSnapshot().enemies[0]?.position.x ?? 0) < 130) run(engine, 0.05);
    send(engine, shieldWall);
    const x = () => engine.getSnapshot().enemies[0]!.position.x;
    return { engine, x };
  };

  it('holds ground enemies for its duration, then lets them go', () => {
    const { engine, x } = useNear('orc');
    const start = x();
    expect(engine.getSnapshot().enemies[0]?.isHeld).toBe(true);
    run(engine, 2.8);
    expect(x()).toBeCloseTo(start);
    run(engine, 1.2);
    expect(x()).toBeGreaterThan(start + 40);
  });

  it('slows bosses instead of holding them', () => {
    const { engine, x } = useNear('forest-guardian');
    const start = x();
    expect(engine.getSnapshot().enemies[0]).toMatchObject({ isHeld: false, isSlowed: true });
    run(engine, 2);
    expect(x() - start).toBeCloseTo(28, 0);
  });

  it('does not affect air units', () => {
    const { engine } = useNear('flying-monster');
    expect(engine.getSnapshot().enemies[0]).toMatchObject({ isHeld: false, isSlowed: false });
  });

  it('stops held enemies from striking the hero', () => {
    const engine = makeEngine({ enemyId: 'troll', heroAt: { x: 0.1, y: 0.5 } });
    engine.dispatch(startWave);
    while (ofType(run(engine, FIXED_STEP_SECONDS), 'HeroDamaged').length === 0);
    send(engine, shieldWall);
    expect(ofType(run(engine, 2.8), 'HeroDamaged')).toHaveLength(0);
    expect(ofType(run(engine, 0.5), 'HeroDamaged')).toHaveLength(1);
  });

  it('cannot be used again until its cooldown ends, and pausing freezes the cooldown', () => {
    const engine = makeEngine();
    send(engine, shieldWall);
    expect(ofType(send(engine, shieldWall), 'HeroRejected')[0]?.problem).toBe('on-cooldown');
    run(engine, 20);
    engine.dispatch({ type: 'PAUSE' });
    run(engine, 60);
    engine.dispatch({ type: 'RESUME' });
    expect(ofType(send(engine, shieldWall), 'HeroAbilityActivated')).toHaveLength(0);
    run(engine, 5);
    expect(ofType(send(engine, shieldWall), 'HeroAbilityActivated')).toHaveLength(1);
  });
});

describe('Root Slam', () => {
  /** A Guardian with a tower beside its route, and the hero close enough to respond. */
  const untilWarning = () => {
    const engine = makeEngine({
      enemyId: 'forest-guardian',
      heroAt: { x: 0.2, y: 0.6 },
      overrides: {
        buildPads: [
          // Beside where the first attack lands, so the boss is still in range afterwards.
          { id: 'pad-a', position: { x: 0.25, y: 0.35 } },
          { id: 'pad-b', position: { x: 0.9, y: 0.35 } },
        ],
      },
    });
    send(engine, buildArcher('pad-a'), buildArcher('pad-b'), startWave);
    const events: GameEvent[] = [];
    while (ofType(events, 'SpecialAttackWarning').length === 0) {
      events.push(...run(engine, FIXED_STEP_SECONDS));
    }
    return engine;
  };

  it('warns first, then stops only nearby towers for its duration', () => {
    const engine = untilWarning();
    expect(engine.getSnapshot().enemies[0]?.warning).toMatchObject({ name: 'Root Slam' });
    expect(ofType(run(engine, 2.4), 'SpecialAttackStruck')).toHaveLength(0);
    expect(ofType(run(engine, 0.2), 'SpecialAttackStruck')).toHaveLength(1);
    expect(engine.getSnapshot().stunnedTowers).toEqual([{ x: 400, y: 315 }]);
    expect(ofType(run(engine, 2.2), 'TowerFired')).toHaveLength(0);
    expect(ofType(run(engine, 0.5), 'TowerFired').length).toBeGreaterThan(0);
    expect(engine.getSnapshot().stunnedTowers).toEqual([]);
  });

  it('is cancelled by Shield Wall during the warning', () => {
    const engine = untilWarning();
    // Walk to the Guardian first; it is about 300 units along the lane.
    engine.dispatch({ type: 'MOVE_HERO', destination: { x: 310, y: 480 } });
    run(engine, 0.5);
    expect(ofType(send(engine, shieldWall), 'SpecialAttackInterrupted')).toHaveLength(1);
    expect(ofType(run(engine, 5), 'SpecialAttackStruck')).toHaveLength(0);
  });

  it('comes more often once the boss is wounded', () => {
    const special = content.enemies.find(({ id }) => id === 'forest-guardian')!.special!;
    expect(special.enragedCooldownSeconds).toBeLessThan(special.cooldownSeconds);
    const enemy = {
      id: 'boss',
      health: 40,
      maxHealth: 100,
      special,
      windupSeconds: 0,
      specialCooldownSeconds: special.cooldownSeconds,
    } as EnemyState;
    const state = {
      enemies: new Map([['boss', enemy]]),
      towers: new Map(),
    } as unknown as GameState;
    updateSpecialAttacks(state, 1, () => undefined);
    expect(enemy.specialCooldownSeconds).toBe(special.enragedCooldownSeconds - 1);
  });
});

describe('Rally', () => {
  it('speeds up nearby towers only, for its duration', () => {
    const engine = makeEngine({ heroAt: { x: 0.5, y: 0.45 } });
    send(engine, buildArcher('pad-a'), buildArcher('pad-b'));
    send(engine, rally);
    expect(engine.getSnapshot().boostedTowers).toEqual([{ x: 800, y: 315 }]);
    run(engine, 5.9);
    expect(engine.getSnapshot().boostedTowers).toHaveLength(1);
    run(engine, 0.2);
    expect(engine.getSnapshot().boostedTowers).toHaveLength(0);
  });

  it('raises the firing rate by its bonus', () => {
    const shots = (useRally: boolean) => {
      const engine = makeEngine({ enemyId: 'troll', heroAt: { x: 0.45, y: 0.3 } });
      send(engine, buildArcher(), startWave);
      while (ofType(run(engine, FIXED_STEP_SECONDS), 'TowerFired').length === 0);
      if (useRally) send(engine, rally);
      return ofType(run(engine, 5.9), 'TowerFired').length;
    };
    expect(shots(false)).toBe(7);
    expect(shots(true)).toBe(9);
  });

  it('rejects unknown abilities', () => {
    const events = send(makeEngine(), { type: 'ACTIVATE_HERO_ABILITY', abilityId: 'fireball' });
    expect(ofType(events, 'HeroRejected')[0]?.problem).toBe('unknown-ability');
  });
});
