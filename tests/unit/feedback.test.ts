import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { getEventHaptic, getEventSound } from '@/application/eventFeedback';
import { GameSession } from '@/application/GameSession';
import { getCatalog } from '@/content';
import { stepVolume } from '@/domain/settings';
import type { GameEvent } from '@/engine/events';
import { createEffect, EffectLayer, MAX_EFFECTS } from '@/presentation/game/effects';
import { toHudState, type HudState } from '@/presentation/game/hud';
import {
  getLevelEnemies,
  getTutorialTip,
  getWarningTip,
  getWavePreview,
} from '@/presentation/game/tips';

const { levels, towers } = getCatalog();
const position = { x: 1, y: 2 };
const defeated: GameEvent = {
  type: 'EnemyDefeated',
  enemyId: 'e',
  definitionId: 'goblin',
  goldReward: 5,
  position,
};
const struck: GameEvent = {
  type: 'SpecialAttackStruck',
  enemyId: 'e',
  definitionId: 'forest-guardian',
  position,
  radius: 200,
};
const frozen: GameEvent = { type: 'HazardStruck', hazardId: 'gale', position, radius: 200 };

describe('sounds and vibration', () => {
  it('gives every tower its own shot, with a sound file', () => {
    const sounds = towers.map((tower) =>
      getEventSound({
        type: 'TowerFired',
        towerId: 't',
        towerDefinitionId: tower.id,
        targetId: 'e',
      }),
    );
    expect(new Set(sounds).size).toBe(towers.length);
    for (const sound of sounds) {
      expect(existsSync(join(__dirname, `../../assets/audio/${sound}.wav`))).toBe(true);
    }
  });

  it('does not vibrate for constant events', () => {
    expect(getEventHaptic(defeated)).toBeNull();
    expect(getEventHaptic({ type: 'LevelWon' })).toBe('success');
  });

  it('announces freezing weather before and when it strikes', () => {
    const warning: GameEvent = { type: 'HazardWarning', hazardId: 'gale' };
    expect(getEventSound(warning)).not.toBeNull();
    expect(getEventHaptic(warning)).toBe('warning');
    expect(getEventSound(frozen)).not.toBeNull();
  });
});

describe('volume steps', () => {
  it.each([
    [0.7, 1, 0.8],
    [0.7, -1, 0.6],
    [0.85, 1, 0.9],
    [0.85, -1, 0.8],
    [1, 1, 1],
    [0, -1, 0],
  ] as const)('%f moved by %i becomes %f', (volume, direction, expected) => {
    expect(stepVolume(volume, direction)).toBeCloseTo(expected);
  });
});

describe('effects', () => {
  it('expire and never exceed the limit', () => {
    const layer = new EffectLayer();
    layer.add(Array(MAX_EFFECTS + 20).fill(defeated), false);
    expect(layer.active).toHaveLength(MAX_EFFECTS);
    layer.advance(1);
    expect(layer.active).toHaveLength(0);
  });

  it('keep only informative effects when reduced', () => {
    expect(createEffect(defeated, true)).toBeNull();
    expect(createEffect(struck, true)).not.toBeNull();
    expect(createEffect(frozen, true)).not.toBeNull();
  });
});

describe('tips and previews', () => {
  const level = levels[0]!;
  const start = toHudState(new GameSession(level).getSnapshot());
  const tip = (hud: HudState, hasMovedHero = false, padId?: string) =>
    getTutorialTip({ hud, hasMovedHero, selection: padId ? { type: 'pad', padId } : null });

  it('lead a new player through the first steps', () => {
    expect(tip(start)).toMatch(/Choose a tower below/);
    expect(tip(start, false, 'pad-1')).toMatch(/Choose a tower/);

    const session = new GameSession(level);
    session.dispatch({ type: 'BUILD_TOWER', padId: 'pad-1', towerDefinitionId: 'archer' });
    session.advance(1 / 30);
    const built = toHudState(session.getSnapshot());
    expect(tip(built)).toMatch(/Start for wave 1/);

    const fighting: HudState = { ...built, waveStatus: 'active' };
    expect(tip(fighting)).toMatch(/Sir Aldric/);
    expect(tip(fighting, true)).toMatch(/enough gold for an upgrade/);
    expect(tip({ ...fighting, gold: 0 }, true)).toBeNull();
  });

  it('preview the next wave only before it starts', () => {
    expect(getWavePreview(level, start)).toBe('Next wave: 6 × Goblin');
    expect(getWavePreview(level, { ...start, waveStatus: 'countdown', waveNumber: 2 })).toBe(
      'Next wave: 8 × Goblin, 3 × Skeleton',
    );
    expect(getWavePreview(level, { ...start, waveStatus: 'active' })).toBeNull();
  });

  it('warn about a boss attack and freezing weather, the boss first', () => {
    expect(getWarningTip(start)).toBeNull();
    expect(getWarningTip({ ...start, bossWarning: 'Root Slam' })).toMatch(/Root Slam.*Shield Wall/);
    const gale: HudState = { ...start, hazardWarning: 'Icy Gale' };
    expect(getWarningTip(gale)).toMatch(/Icy Gale.*Rally/);
    expect(getWarningTip({ ...gale, bossWarning: 'Root Slam' })).toMatch(/Root Slam/);
  });

  it('list each enemy once in the briefing', () => {
    expect(getLevelEnemies(levels[4]!).map((enemy) => enemy.id)).toEqual([
      'goblin',
      'skeleton',
      'orc',
      'flying-monster',
      'troll',
      'forest-guardian',
    ]);
  });
});
