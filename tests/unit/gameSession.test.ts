import { GameSession } from '@/application/GameSession';
import { getCatalog } from '@/content';
import { getBuildOptions } from '@/presentation/game/buildOptions';
import { getStartWaveLabel, isSameHud, toHudState } from '@/presentation/game/hud';

const level = getCatalog().levels[0]!;

function playFrames(session: GameSession, frames: number) {
  for (let frame = 0; frame < frames; frame++) session.advance(1 / 60);
}

describe('GameSession', () => {
  it('stays paused after the app is suspended until the player resumes', () => {
    const session = new GameSession(level);
    session.dispatch({ type: 'START_WAVE' });
    playFrames(session, 60);
    session.suspend();
    const suspended = session.getSnapshot();
    expect(suspended.isPaused).toBe(true);

    playFrames(session, 60);
    expect(session.getSnapshot()).toEqual(suspended);

    session.dispatch({ type: 'RESUME' });
    playFrames(session, 60);
    expect(session.getSnapshot().elapsedSeconds).toBeGreaterThan(suspended.elapsedSeconds);
  });
});

describe('level results', () => {
  it('reports a finished level exactly once', () => {
    const session = new GameSession(level);
    session.dispatch({ type: 'START_WAVE' });
    expect(session.takeResult()).toBeNull();
    playFrames(session, 60 * 240);
    expect(session.takeResult()).toMatchObject({
      levelId: level.id,
      outcome: 'defeat',
      stars: 0,
      livesRemaining: 0,
    });
    playFrames(session, 60);
    expect(session.takeResult()).toBeNull();
  });

  it('scores a victory from defeated enemies and lives', () => {
    const easy = structuredClone(level);
    easy.startingGold = 5000;
    const session = new GameSession(easy);
    for (const pad of easy.buildPads) {
      session.dispatch({ type: 'BUILD_TOWER', padId: pad.id, towerDefinitionId: 'mage' });
    }
    session.dispatch({ type: 'START_WAVE' });
    playFrames(session, 60 * 240);
    const result = session.takeResult();
    // 24 goblins at 80 points and 11 skeletons at 90, plus 20 lives at 100.
    expect(result).toMatchObject({ outcome: 'victory', stars: 3, score: 4910, livesRemaining: 20 });
  });
});

describe('build options', () => {
  const { towers } = getCatalog();

  it('shows how much gold is missing', () => {
    const options = getBuildOptions(towers, 130);
    expect(options.map((option) => [option.tower.id, option.missingGold])).toEqual([
      ['archer', 0],
      ['mage', 20],
      ['cannon', 45],
      ['frost', 0],
    ]);
  });

  it('offers only the towers a pad allows', () => {
    const options = getBuildOptions(towers, 500, ['mage']);
    expect(options.map((option) => option.tower.id)).toEqual(['mage']);
  });
});

describe('HUD', () => {
  it('offers to start a wave only when one can start', () => {
    const session = new GameSession(level);
    const ready = toHudState(session.getSnapshot());
    expect(getStartWaveLabel(ready)).toBe('Start wave 1');
    expect(getStartWaveLabel({ ...ready, isPaused: true })).toBeNull();
    expect(getStartWaveLabel({ ...ready, waveStatus: 'active' })).toBeNull();
    expect(
      getStartWaveLabel({ ...ready, waveStatus: 'countdown', waveNumber: 2, countdownSeconds: 9 }),
    ).toBe('Start wave 2 (9s)');
  });

  it('changes only when visible values change', () => {
    const session = new GameSession(level);
    session.dispatch({ type: 'START_WAVE' });
    playFrames(session, 10);
    const before = toHudState(session.getSnapshot());
    playFrames(session, 5);
    expect(isSameHud(before, toHudState(session.getSnapshot()))).toBe(true);
    session.dispatch({ type: 'SET_SPEED', speed: 2 });
    expect(isSameHud(before, toHudState(session.getSnapshot()))).toBe(false);
  });
});
