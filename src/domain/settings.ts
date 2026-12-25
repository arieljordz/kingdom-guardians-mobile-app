export interface GameSettings {
  readonly isMusicEnabled: boolean;
  /** From 0 to 1. */
  readonly musicVolume: number;
  readonly isSfxEnabled: boolean;
  /** From 0 to 1. */
  readonly sfxVolume: number;
  readonly isHapticsEnabled: boolean;
  readonly hasReducedEffects: boolean;
}

/** Matches the defaults in the player_settings table. */
export const DEFAULT_SETTINGS: GameSettings = {
  isMusicEnabled: true,
  musicVolume: 0.7,
  isSfxEnabled: true,
  sfxVolume: 0.85,
  isHapticsEnabled: true,
  hasReducedEffects: false,
};

const VOLUME_STEPS = 10;

/** Moves a volume to the next 10% step up or down, within 0 to 1. */
export function stepVolume(volume: number, direction: 1 | -1): number {
  const position = volume * VOLUME_STEPS;
  const next = direction === 1 ? Math.floor(position + 1.001) : Math.ceil(position - 1.001);
  return Math.min(Math.max(next, 0), VOLUME_STEPS) / VOLUME_STEPS;
}
