import type { GameSpeed } from './state';
import type { TargetingPolicy } from './targeting';

/** Applied immediately, outside the simulation tick, so a paused game can resume. */
export type SessionCommand =
  | { readonly type: 'PAUSE' }
  | { readonly type: 'RESUME' }
  | { readonly type: 'SET_SPEED'; readonly speed: GameSpeed };

/** Queued and applied at the start of the next simulation tick. */
export type GameplayCommand =
  | { readonly type: 'START_WAVE' }
  | {
      readonly type: 'BUILD_TOWER';
      readonly padId: string;
      readonly towerDefinitionId: string;
    }
  | {
      readonly type: 'SET_TOWER_TARGETING';
      readonly towerId: string;
      readonly targeting: TargetingPolicy;
    };

export type GameCommand = SessionCommand | GameplayCommand;
