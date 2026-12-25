import { GameSession } from '@/application/GameSession';
import { getCatalog } from '@/content';
import type { GameEvent } from '@/engine/events';
import { getOpenPadIds } from '@/presentation/game/buildOptions';
import { describeDefeat } from '@/presentation/game/defeat';
import { createHint, getNotice } from '@/presentation/game/notices';
import { getTowerStatList } from '@/presentation/game/towerStats';
import { useBattlefieldStore, type Notice } from '@/store/battlefieldStore';

const { levels, towers } = getCatalog();
const level = levels[0]!;
const bossLevel = levels.find(({ id }) => id === 'guardian-grove')!;

function escaped(definitionId: string, leakDamage: number): GameEvent {
  return { type: 'EnemyEscaped', enemyId: 'e', definitionId, leakDamage };
}

describe('battle notices', () => {
  it('announces waves, the final wave and the boss', () => {
    const start = (waveId: string): GameEvent => ({ type: 'WaveStarted', waveId });
    const { waves } = level;
    expect(getNotice([start(waves[0]!.id)], level)?.title).toBe(`Wave 1 of ${waves.length}`);
    expect(getNotice([start(waves[waves.length - 1]!.id)], level)?.title).toBe('Final wave');
    const bossWave = bossLevel.waves[bossLevel.waves.length - 1]!;
    expect(getNotice([start(bossWave.id)], bossLevel)).toMatchObject({
      title: 'Boss incoming',
      tone: 'danger',
    });
  });

  it('adds up enemies that escape together', () => {
    expect(getNotice([escaped('goblin', 1)], level)).toMatchObject({
      title: 'Goblin got through',
      detail: '1 life lost',
    });
    expect(getNotice([escaped('goblin', 1), escaped('orc', 2)], level)).toMatchObject({
      title: '2 enemies got through',
      detail: '3 lives lost',
    });
  });

  it('prefers the more important news and leaves the end to the results screen', () => {
    const wave: GameEvent = { type: 'WaveStarted', waveId: level.waves[0]!.id };
    expect(getNotice([escaped('goblin', 1), wave], level)?.title).toContain('Wave 1');
    expect(getNotice([wave, { type: 'LevelLost' }], level)).toBeNull();
    expect(getNotice([], level)).toBeNull();
  });
});

describe('battlefield store', () => {
  const store = () => useBattlefieldStore.getState();
  const boss: Notice = { tone: 'danger', title: 'Boss incoming', priority: 3 };
  beforeEach(() => store().reset());

  it('does not let a hint replace a boss warning', () => {
    store().showNotice(boss);
    store().showNotice(createHint('Not enough gold'));
    expect(store().notice?.content).toBe(boss);
  });

  it('ignores a timer that belongs to an older notice', () => {
    store().showNotice(createHint('One'));
    const oldId = store().notice!.id;
    store().showNotice(createHint('Two'));
    store().dismissNotice(oldId);
    expect(store().notice?.content.title).toBe('Two');
    store().dismissNotice(store().notice!.id);
    expect(store().notice).toBeNull();
  });
});

describe('building', () => {
  it('offers the empty pads that accept the chosen tower', () => {
    const session = new GameSession(level);
    const [first, second, ...rest] = level.buildPads;
    session.dispatch({ type: 'BUILD_TOWER', padId: first!.id, towerDefinitionId: 'archer' });
    const built = session.advance(0.1).snapshot.towers;
    expect(built).toHaveLength(1);

    const pads = [first!, { ...second!, allowedTowerIds: ['mage'] }, ...rest];
    const open = (towerDefinitionId: string) =>
      getOpenPadIds(pads, built, { type: 'tower', towerDefinitionId });
    expect(open('archer')).toEqual(new Set(rest.map(({ id }) => id)));
    expect(open('mage').has(second!.id)).toBe(true);
    expect(getOpenPadIds(pads, built, null).size).toBe(0);
  });

  it.each(towers.map((tower) => ({ tower, id: tower.id })))(
    'shows what an upgrade changes: $id',
    ({ tower }) => {
      const damage = getTowerStatList(tower, 1).find(({ label }) => label === 'Damage');
      expect(damage).toMatchObject({
        value: `${tower.tiers[0]!.damage}`,
        next: `${tower.tiers[1]!.damage}`,
      });
      const highest = getTowerStatList(tower, tower.tiers.length);
      expect(highest.every(({ next }) => next === null)).toBe(true);
    },
  );
});

describe('defeat', () => {
  it('names the enemy that cost the most lives', () => {
    const cause = describeDefeat([
      { enemyId: 'goblin', livesLost: 4 },
      { enemyId: 'orc', livesLost: 6 },
    ]);
    expect(cause?.enemyId).toBe('orc');
    expect(cause?.summary).toContain('6 lives');
    expect(describeDefeat([])).toBeNull();
  });

  it('matches the lives lost in a battle without towers', () => {
    const session = new GameSession(level);
    for (let frame = 0; frame < 20000; frame++) {
      const { snapshot } = session.advance(0.1);
      if (snapshot.phase === 'defeat') break;
      if (snapshot.waveStatus === 'waiting') session.dispatch({ type: 'START_WAVE' });
    }
    expect(session.getSnapshot().phase).toBe('defeat');
    const lost = session.getLeaks().reduce((total, { livesLost }) => total + livesLost, 0);
    expect(lost).toBeGreaterThanOrEqual(level.startingLives);
    expect(describeDefeat(session.getLeaks())).not.toBeNull();
  });
});
