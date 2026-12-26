import { getCatalog } from '@/content';
import type { BattleDefinition } from '@/content/schemas/endless';
import type { EndlessResult } from '@/domain/endless';
import type { LevelResult } from '@/domain/progression';
import { calculateFinalScore, calculateStars } from '@/domain/scoring';
import type { GameCommand } from '@/engine/commands';
import type { GameEvent } from '@/engine/events';
import { GameEngine } from '@/engine/GameEngine';
import { GameLoop } from '@/engine/GameLoop';
import type { GameSnapshot } from '@/engine/snapshot';

import type { BattleResult } from './progress';

/** Lives lost to one kind of enemy. */
export interface EnemyLeak {
  readonly enemyId: string;
  readonly livesLost: number;
}

/** One attempt at a level, or one endless run. Restarting creates a new session. */
export class GameSession {
  private readonly engine: GameEngine;
  private readonly loop: GameLoop;
  private readonly livesLost = new Map<string, number>();
  private pendingResult: BattleResult | null = null;
  private hasEnded = false;

  constructor(private readonly level: BattleDefinition) {
    this.engine = new GameEngine(level, getCatalog());
    this.loop = new GameLoop(this.engine);
  }

  dispatch(command: GameCommand): boolean {
    return !this.hasEnded && this.engine.dispatch(command);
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
      if (event.type === 'LevelWon') this.end(this.createResult('victory', snapshot));
      if (event.type === 'LevelLost') {
        this.end(this.getRun() ?? this.createResult('defeat', snapshot));
      }
    }
    return { snapshot, events };
  }

  /** Returns the result once, after the level ends, so it cannot be saved twice. */
  takeResult(): BattleResult | null {
    const result = this.pendingResult;
    this.pendingResult = null;
    return result;
  }

  /** How far the endless run is, or null in a level. */
  getRun(): EndlessResult | null {
    if (!this.level.endless) return null;
    const { waveNumber, enemyScore } = this.engine.getSnapshot();
    return {
      outcome: 'endless',
      mapId: this.level.id,
      wavesCompleted: waveNumber - 1,
      score: enemyScore,
    };
  }

  /** Ends an endless run where it stands. The result comes from `takeResult`, as after a defeat. */
  endRun(): void {
    const run = this.getRun();
    if (!run || this.hasEnded) return;
    this.suspend();
    this.end(run);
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

  private end(result: BattleResult): void {
    this.pendingResult = result;
    this.hasEnded = true;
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
