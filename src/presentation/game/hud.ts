import type { GameSnapshot } from '@/engine/snapshot';

/** The parts of a snapshot shown as text. Excludes anything that changes every frame. */
export type HudState = Omit<GameSnapshot, 'enemies' | 'projectiles' | 'elapsedSeconds'>;

export function toHudState(snapshot: GameSnapshot): HudState {
  const {
    enemies: _enemies,
    projectiles: _projectiles,
    elapsedSeconds: _elapsedSeconds,
    ...rest
  } = snapshot;
  return { ...rest, countdownSeconds: Math.ceil(rest.countdownSeconds) };
}

export function isSameHud(a: HudState, b: HudState): boolean {
  return (Object.keys(a) as (keyof HudState)[]).every((key) => a[key] === b[key]);
}

/** Label for the start-wave button, or null when no wave can be started. */
export function getStartWaveLabel(hud: HudState): string | null {
  if (hud.isPaused) return null;
  if (hud.waveStatus === 'waiting') return 'Start wave 1';
  if (hud.waveStatus === 'countdown') {
    return `Start wave ${hud.waveNumber} now (${hud.countdownSeconds}s)`;
  }
  return null;
}
