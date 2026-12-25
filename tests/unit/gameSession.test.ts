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
    ).toBe('Start wave 2 now (9s)');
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
