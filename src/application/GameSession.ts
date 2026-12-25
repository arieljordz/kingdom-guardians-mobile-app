import { getCatalog } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import type { GameCommand } from '@/engine/commands';
import { GameEngine } from '@/engine/GameEngine';
import { GameLoop } from '@/engine/GameLoop';
import type { GameSnapshot } from '@/engine/snapshot';

/** One attempt at a level. Restarting creates a new session. */
export class GameSession {
  private readonly engine: GameEngine;
  private readonly loop: GameLoop;

  constructor(level: LevelDefinition) {
    this.engine = new GameEngine(level, getCatalog().enemies);
    this.loop = new GameLoop(this.engine);
  }

  dispatch(command: GameCommand): boolean {
    return this.engine.dispatch(command);
  }

  getSnapshot(): GameSnapshot {
    return this.engine.getSnapshot();
  }

  advance(frameDeltaSeconds: number): GameSnapshot {
    this.loop.advance(frameDeltaSeconds);
    // Nothing consumes events yet; drain them so they cannot pile up.
    this.engine.drainEvents();
    return this.engine.getSnapshot();
  }

  /** Pauses and drops partial frame time. The player must resume. */
  suspend(): void {
    this.engine.dispatch({ type: 'PAUSE' });
    this.loop.reset();
  }
}
