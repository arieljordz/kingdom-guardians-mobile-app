import '../support/skia';

import { GameSession } from '@/application/GameSession';
import { bundledContent, findBattle, getCatalog, isEndlessMapUnlocked } from '@/content';
import { parseCatalog } from '@/content/catalog';
import type { BattleDefinition, EndlessRules } from '@/content/schemas/endless';
import { getReinforcementCost, isNewRecord, reinforceTier } from '@/domain/endless';
import type { LevelProgress } from '@/domain/progression';
import { countBattleWaves, createEndlessWave, getBattleGroups } from '@/domain/waves';
import type { GameEvent } from '@/engine/events';
import { GameEngine } from '@/engine/GameEngine';
import { FIXED_STEP_SECONDS } from '@/engine/GameLoop';
import { MAX_ACTIVE_ENEMIES } from '@/engine/systems/waveSystem';
import { createLevelManifest } from '@/presentation/game/battleArt';
import { getStartWaveLabel, toHudState } from '@/presentation/game/hud';
import { getNotice } from '@/presentation/game/notices';
import { getLevelEnemies, getWaveEnemies } from '@/presentation/game/tips';
import { compareTiers } from '@/presentation/game/towerStats';

const content = getCatalog();
const { endlessMaps, enemies, towers, worlds } = content;
const forest = findBattle('endless-enchanted-forest')!;
const { rules } = forest.endless!;
const waves = Array.from({ length: 60 }, (_, index) => createEndlessWave(rules, index + 1));
const isBoss = (id: string) => enemies.find((enemy) => enemy.id === id)!.isBoss;

/** Weak waves of one goblin that end quickly, with a boss wave every second time. */
function makeBattle(change: Partial<EndlessRules> = {}, startingGold = 100_000): BattleDefinition {
  const goblin = {
    enemyId: 'goblin',
    pathId: 'main-road',
    count: 1,
    intervalSeconds: 1,
    delaySeconds: 0,
  };
  return {
    ...forest,
    startingGold,
    endless: {
      badgeWaves: [2],
      rules: {
        ...rules,
        patterns: [{ fromWave: 1, groups: [goblin] }],
        bossWave: { every: 2, boss: goblin, escorts: [], livesReward: 1 },
        ...change,
      },
    },
  };
}

function run(engine: GameEngine, seconds: number): GameEvent[] {
  for (let time = 0; time < seconds; time += FIXED_STEP_SECONDS) engine.tick(FIXED_STEP_SECONDS);
  return engine.drainEvents();
}

function buildTower(engine: GameEngine, towerDefinitionId: string, upgrades: number) {
  engine.dispatch({ type: 'BUILD_TOWER', padId: 'pad-1', towerDefinitionId });
  run(engine, 0.1);
  const towerId = engine.getSnapshot().towers[0]!.id;
  for (let count = 0; count < upgrades; count++) {
    engine.dispatch({ type: 'UPGRADE_TOWER', towerId });
  }
  run(engine, 0.1);
  return { towerId, read: () => engine.getSnapshot().towers[0]! };
}

/** Runs until the current wave is over. The goblin escapes when there are no towers. */
function finishWave(engine: GameEngine) {
  engine.dispatch({ type: 'START_WAVE' });
  run(engine, 0.1);
  for (let second = 0; second < 90 && engine.getSnapshot().waveStatus === 'active'; second++) {
    run(engine, 1);
  }
}

describe('endless waves', () => {
  it('never end and are the same every time', () => {
    expect(countBattleWaves(forest)).toBeNull();
    expect(createEndlessWave(rules, 37)).toEqual(waves[36]);
  });

  it('bring one boss every tenth wave and never in between', () => {
    waves.forEach(({ groups, livesReward }, index) => {
      const bosses = groups.filter(({ enemyId }) => isBoss(enemyId));
      const isBossWave = (index + 1) % 10 === 0;
      expect(bosses.map(({ count }) => count)).toEqual(isBossWave ? [1] : []);
      expect(livesReward).toBe(isBossWave ? 1 : 0);
    });
  });

  it('get healthier without a limit, but keep the crowd under one', () => {
    const { fromWave } = rules.healthGrowth;
    expect(waves[fromWave - 2]!.healthMultiplier).toBe(1);
    for (let index = fromWave - 1; index < waves.length; index++) {
      expect(waves[index]!.healthMultiplier).toBeGreaterThan(waves[index - 1]!.healthMultiplier);
    }
    for (const { groups } of waves) {
      const total = groups.reduce((sum, { count }) => sum + count, 0);
      expect(total).toBeLessThanOrEqual(MAX_ACTIVE_ENEMIES);
    }
  });

  it('use only enemies the player met in that world', () => {
    for (const map of endlessMaps) {
      const world = worlds.find(({ id }) => id === map.worldId)!;
      const met = world.levelIds.flatMap((id) =>
        getLevelEnemies(findBattle(id)!).map((enemy) => enemy.id),
      );
      for (const { enemyId } of getBattleGroups(findBattle(map.id)!)) {
        expect(met).toContain(enemyId);
      }
    }
  });

  it('raise health but not speed in the engine', () => {
    const measure = (perWave: number) => {
      const battle = makeBattle({ healthGrowth: { fromWave: 1, perWave } });
      const engine = new GameEngine(battle, content);
      buildTower(engine, 'archer', 0);
      engine.dispatch({ type: 'START_WAVE' });
      run(engine, 3.5);
      return engine.getSnapshot().enemies[0]!;
    };
    const [normal, tough] = [measure(0.0001), measure(9)];
    expect(tough.position).toEqual(normal.position);
    expect(tough.healthFraction).toBeGreaterThan(normal.healthFraction);
  });
});

describe('endless lives and gold', () => {
  it('gives a life back after a boss wave, but never more than at the start', () => {
    const engine = new GameEngine(makeBattle(), content);
    const start = forest.startingLives;
    finishWave(engine);
    expect(engine.getSnapshot().lives).toBe(start - 1);
    // The second wave costs one life and returns one.
    finishWave(engine);
    expect(engine.getSnapshot()).toMatchObject({ lives: start - 1, waveNumber: 3 });

    const safe = new GameEngine(makeBattle(), content);
    buildTower(safe, 'archer', 2);
    finishWave(safe);
    finishWave(safe);
    expect(safe.getSnapshot()).toMatchObject({ lives: start, waveNumber: 3 });
  });

  it('pays for skipped seconds once, and nothing for waiting', () => {
    const start = () => {
      const engine = new GameEngine(makeBattle({ countdownSeconds: 10 }), content);
      expect(engine.getSnapshot().earlyStartGold).toBe(0);
      finishWave(engine);
      return engine;
    };
    const early = start();
    const { gold, earlyStartGold } = early.getSnapshot();
    expect(earlyStartGold).toBeGreaterThan(0);
    early.dispatch({ type: 'START_WAVE' });
    early.dispatch({ type: 'START_WAVE' });
    run(early, 0.1);
    expect(early.getSnapshot()).toMatchObject({ gold: gold + earlyStartGold, earlyStartGold: 0 });

    const patient = start();
    run(patient, 10.5);
    expect(patient.getSnapshot()).toMatchObject({ gold, waveStatus: 'active' });
  });

  it('pays nothing for starting early in a level', () => {
    const engine = new GameEngine(findBattle('forest-road')!, content);
    buildTower(engine, 'archer', 0);
    engine.dispatch({ type: 'START_WAVE' });
    for (let second = 0; second < 90; second++) {
      run(engine, 1);
      if (engine.getSnapshot().waveStatus === 'countdown') break;
    }
    expect(engine.getSnapshot()).toMatchObject({ waveStatus: 'countdown', earlyStartGold: 0 });
  });
});

describe('reinforcing', () => {
  const archer = towers.find(({ id }) => id === 'archer')!;
  const highest = archer.tiers[2]!;

  it('adds damage after the highest level, for a rising price', () => {
    const engine = new GameEngine(makeBattle(), content);
    const { towerId, read } = buildTower(engine, 'archer', 2);
    expect(read()).toMatchObject({ level: 3, reinforcements: 0, damage: highest.damage });
    const first = read().upgrade!;
    expect(first.isReinforcement).toBe(true);
    const { gold } = engine.getSnapshot();
    engine.dispatch({ type: 'UPGRADE_TOWER', towerId });
    run(engine, 0.1);
    expect(engine.getSnapshot().gold).toBe(gold - first.cost);
    expect(read()).toMatchObject({ level: 3, reinforcements: 1 });
    expect(read().damage).toBeCloseTo(highest.damage * 1.1);
    expect(read().upgrade!.cost).toBeGreaterThan(first.cost);
  });

  it('counts towards the sell value', () => {
    const engine = new GameEngine(makeBattle(), content);
    const { read } = buildTower(engine, 'archer', 4);
    const { reinforcement } = rules;
    const spent =
      archer.tiers.reduce((total, { cost }) => total + cost, 0) +
      getReinforcementCost(highest, 0, reinforcement) +
      getReinforcementCost(highest, 1, reinforcement);
    expect(read().sellValue).toBe(Math.floor(spent * forest.sellRefundFraction + 1e-6));
  });

  it('is refused without enough gold', () => {
    const cost = archer.tiers.reduce((total, tier) => total + tier.cost, 0);
    const engine = new GameEngine(makeBattle({}, cost), content);
    const { towerId, read } = buildTower(engine, 'archer', 2);
    engine.dispatch({ type: 'UPGRADE_TOWER', towerId });
    expect(run(engine, 0.1)).toContainEqual({
      type: 'TowerRejected',
      towerId,
      problem: 'not-enough-gold',
    });
    expect(read().reinforcements).toBe(0);
  });

  it('does not exist in levels', () => {
    const level = { ...findBattle('forest-road')!, startingGold: 100_000 };
    const engine = new GameEngine(level, content);
    const { read } = buildTower(engine, 'archer', 5);
    expect(read()).toMatchObject({ level: 3, reinforcements: 0, upgrade: null });
  });

  it('lengthens the slow of frost towers up to a limit, but not its strength', () => {
    const frost = towers.find(({ id }) => id === 'frost')!.tiers[2]!;
    const { slowSeconds, maxExtraSlowSeconds } = rules.reinforcement;
    const once = reinforceTier(frost, 1, rules.reinforcement).slow!;
    expect(once.durationSeconds).toBeCloseTo(frost.slow!.durationSeconds + slowSeconds);
    const often = reinforceTier(frost, 500, rules.reinforcement).slow!;
    expect(often).toEqual({
      fraction: frost.slow!.fraction,
      durationSeconds: frost.slow!.durationSeconds + maxExtraSlowSeconds,
    });
    const labels = compareTiers(frost, reinforceTier(frost, 1, rules.reinforcement), true);
    expect(labels.find(({ label }) => label === 'Slow lasts')?.next).toBeTruthy();
  });
});

describe('an endless run', () => {
  it('ends in defeat with the waves completed, once', () => {
    const session = new GameSession(forest);
    session.dispatch({ type: 'START_WAVE' });
    for (let frame = 0; frame < 20_000 && session.getSnapshot().phase !== 'defeat'; frame++) {
      session.advance(0.1);
    }
    const { waveNumber } = session.getSnapshot();
    expect(session.takeResult()).toEqual({
      outcome: 'endless',
      mapId: forest.id,
      wavesCompleted: waveNumber - 1,
      score: 0,
    });
    session.endRun();
    expect(session.takeResult()).toBeNull();
  });

  it('can be ended by the player and then stands still', () => {
    const session = new GameSession(makeBattle());
    session.dispatch({ type: 'START_WAVE' });
    for (let frame = 0; session.getSnapshot().waveNumber < 2 && frame < 900; frame++) {
      session.advance(0.1);
    }
    session.endRun();
    session.endRun();
    expect(session.takeResult()).toMatchObject({ outcome: 'endless', wavesCompleted: 1 });
    expect(session.takeResult()).toBeNull();
    const before = session.getSnapshot();
    expect(session.dispatch({ type: 'RESUME' })).toBe(false);
    session.advance(1);
    expect(session.getSnapshot()).toEqual(before);
  });

  it('cannot end a level', () => {
    const session = new GameSession(findBattle('forest-road')!);
    session.endRun();
    expect(session.getRun()).toBeNull();
    expect(session.takeResult()).toBeNull();
    expect(session.getSnapshot().isPaused).toBe(false);
  });

  it('beats a record with more waves first, then with a higher score', () => {
    const result = { outcome: 'endless', mapId: 'm', wavesCompleted: 5, score: 100 } as const;
    const record = (bestWaves: number, bestScore: number) => ({ mapId: 'm', bestWaves, bestScore });
    expect(isNewRecord(result, undefined)).toBe(true);
    expect(isNewRecord({ ...result, wavesCompleted: 0 }, undefined)).toBe(false);
    expect(isNewRecord(result, record(4, 999))).toBe(true);
    expect(isNewRecord(result, record(5, 99))).toBe(true);
    expect(isNewRecord(result, record(5, 100))).toBe(false);
    expect(isNewRecord(result, record(6, 0))).toBe(false);
  });
});

describe('endless content', () => {
  const withForest = (change: (map: (typeof bundledContent.endlessMaps)[number]) => void) => {
    const copy = structuredClone(bundledContent);
    change(copy.endlessMaps[0]!);
    return () => parseCatalog(copy);
  };

  it('opens only after the whole world is complete', () => {
    const [world] = worlds;
    const levels = new Map(
      world!.levelIds.map((levelId): [string, LevelProgress] => [
        levelId,
        {
          levelId,
          isUnlocked: true,
          isCompleted: true,
          bestStars: 1,
          bestScore: 1,
          bestLivesRemaining: 1,
          attempts: 1,
        },
      ]),
    );
    expect(isEndlessMapUnlocked(forest.id, levels)).toBe(true);
    const last = world!.levelIds[world!.levelIds.length - 1]!;
    levels.set(last, { ...levels.get(last)!, isCompleted: false });
    expect(isEndlessMapUnlocked(forest.id, levels)).toBe(false);
    expect(isEndlessMapUnlocked('no-such-map', levels)).toBe(false);
  });

  it('is checked like the levels', () => {
    expect(withForest((map) => (map.worldId = 'nowhere'))).toThrow(/unknown world/);
    expect(withForest((map) => (map.levelId = 'dune-gate'))).toThrow(/not part of its world/);
    expect(withForest((map) => (map.id = 'forest-road'))).toThrow(/ID of a level/);
    expect(withForest((map) => (map.rules.bossWave.boss.enemyId = 'orc'))).toThrow(/not a boss/);
    expect(withForest((map) => (map.rules.patterns[0]!.fromWave = 2))).toThrow(
      /no pattern for wave 1/,
    );
    expect(withForest((map) => (map.rules.patterns[0]!.groups[0]!.pathId = 'sky-route'))).toThrow(
      /along a air path/,
    );
  });

  it('loads the art of every enemy that can come', () => {
    const manifest = createLevelManifest(forest);
    for (const { enemyId } of getBattleGroups(forest)) {
      expect(manifest.has(`enemies/${enemyId}`)).toBe(true);
    }
  });
});

describe('endless texts', () => {
  it('announce waves without a total, the boss and a badge', () => {
    const started = (waveId: string): GameEvent => ({ type: 'WaveStarted', waveId });
    expect(getNotice([started('wave-7')], forest)?.title).toBe('Wave 7');
    expect(getNotice([started('wave-20')], forest)?.title).toBe('Boss incoming');
    const cleared = (waveId: string): GameEvent => ({ type: 'WaveCompleted', waveId });
    expect(getNotice([cleared('wave-9')], forest)?.title).toBe('Wave 9 cleared');
    expect(getNotice([cleared('wave-10')], forest)?.title).toBe('Wave 10 cleared: badge earned');
  });

  it('preview the next wave and the gold for starting early', () => {
    const hud = toHudState(new GameSession(forest).getSnapshot());
    expect(getWaveEnemies(forest, hud).map(({ enemy }) => enemy.id)).toEqual(['goblin']);
    const later = {
      ...hud,
      waveStatus: 'countdown',
      waveNumber: 10,
      countdownSeconds: 8,
      earlyStartGold: 16,
    } as const;
    expect(getWaveEnemies(forest, later).some(({ enemy }) => enemy.isBoss)).toBe(true);
    expect(getStartWaveLabel(later)).toBe('Start wave 10 (8s, 16 extra gold)');
  });
});
