import type { GameSpeed } from './state';

/** Applied immediately, outside the simulation tick, so a paused game can resume. */
export type SessionCommand =
  | { readonly type: 'PAUSE' }
  | { readonly type: 'RESUME' }
  | { readonly type: 'SET_SPEED'; readonly speed: GameSpeed };

/** Queued and applied at the start of the next simulation tick. */
export type GameplayCommand = { readonly type: 'START_WAVE' };

export type GameCommand = SessionCommand | GameplayCommand;
