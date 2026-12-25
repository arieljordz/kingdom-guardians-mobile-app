import { getCatalog } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import type { LevelResult } from '@/domain/progression';
import { calculateFinalScore, calculateStars } from '@/domain/scoring';
import type { GameCommand } from '@/engine/commands';
import type { GameEvent } from '@/engine/events';
import { GameEngine } from '@/engine/GameEngine';
import { GameLoop } from '@/engine/GameLoop';
import type { GameSnapshot } from '@/engine/snapshot';

/** Lives lost to one kind of enemy. */
export interface EnemyLeak {
  readonly enemyId: string;
  readonly livesLost: number;
}

/** One attempt at a level. Restarting creates a new session. */
export class GameSession {
  private readonly engine: GameEngine;
  private readonly loop: GameLoop;
  private readonly livesLost = new Map<string, number>();
  private pendingResult: LevelResult | null = null;

  constructor(private readonly level: LevelDefinition) {
    this.engine = new GameEngine(level, getCatalog());
    this.loop = new GameLoop(this.engine);
  }

  dispatch(command: GameCommand): boolean {
    return this.engine.dispatch(command);
  }

  getSnapshot(): GameSnapshot {
    return this.engine.getSnapshot();
  }

  /** Runs the simulation for one frame and returns what changed. */
  advance(frameDeltaSeconds: number): { snapshot: GameSnapshot; events: GameEvent[] } {
    this.loop.advance(frameDeltaSeconds);
    const snapshot = this.engine.getSnapshot();
    const events = this.engine.drainEvents();
    for (const event of events) {
      if (event.type === 'EnemyEscaped') {
        const previous = this.livesLost.get(event.definitionId) ?? 0;
        this.livesLost.set(event.definitionId, previous + event.leakDamage);
      }
      if (event.type === 'LevelWon') this.pendingResult = this.createResult('victory', snapshot);
      if (event.type === 'LevelLost') this.pendingResult = this.createResult('defeat', snapshot);
    }
    return { snapshot, events };
  }

  /** Returns the result once, after the level ends, so it cannot be saved twice. */
  takeResult(): LevelResult | null {
    const result = this.pendingResult;
    this.pendingResult = null;
    return result;
  }

  /** Which enemies got through so far, in order of first escape. */
  getLeaks(): EnemyLeak[] {
    return Array.from(this.livesLost, ([enemyId, livesLost]) => ({ enemyId, livesLost }));
  }

  /** Pauses and drops partial frame time. The player must resume. */
  suspend(): void {
    this.engine.dispatch({ type: 'PAUSE' });
    this.loop.reset();
  }

  private createResult(outcome: LevelResult['outcome'], snapshot: GameSnapshot): LevelResult {
    const { startingLives, starThresholds, id } = this.level;
    return {
      levelId: id,
      outcome,
      stars:
        outcome === 'victory' ? calculateStars(snapshot.lives, startingLives, starThresholds) : 0,
      score: calculateFinalScore(snapshot.enemyScore, snapshot.lives),
      livesRemaining: snapshot.lives,
    };
  }
}
