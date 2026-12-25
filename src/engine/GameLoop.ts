import type { GameEngine } from './GameEngine';

export const FIXED_STEP_SECONDS = 1 / 60;
export const MAX_FRAME_DELTA_SECONDS = 0.1;
/** Enough steps for the longest allowed frame at 2x speed. */
export const MAX_STEPS_PER_FRAME = 12;

/** Turns variable frame times into fixed simulation steps. */
export class GameLoop {
  private accumulator = 0;

  constructor(private readonly engine: GameEngine) {}

  /** Runs the steps due for this frame and returns how many ran. */
  advance(frameDeltaSeconds: number): number {
    if (!this.engine.isRunning) return 0;
    const delta = Math.min(Math.max(frameDeltaSeconds, 0), MAX_FRAME_DELTA_SECONDS);
    this.accumulator += delta * this.engine.speed;

    let steps = 0;
    while (
      this.accumulator >= FIXED_STEP_SECONDS &&
      steps < MAX_STEPS_PER_FRAME &&
      this.engine.isRunning
    ) {
      this.engine.tick(FIXED_STEP_SECONDS);
      this.accumulator -= FIXED_STEP_SECONDS;
      steps++;
    }
    this.accumulator %= FIXED_STEP_SECONDS;
    return steps;
  }

  /** Drops partial time, for example after the app was suspended. */
  reset(): void {
    this.accumulator = 0;
  }
}
