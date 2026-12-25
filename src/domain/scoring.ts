export const SCORE_PER_GOLD_REWARD = 10;
export const SCORE_PER_LIFE = 100;

export const MAX_STARS = 3;

export type Stars = 0 | 1 | 2 | 3;

export interface StarThresholds {
  /** Shares of the starting lives, from 0 to 1. */
  readonly twoStars: number;
  readonly threeStars: number;
}

/** Stars for a victory. A defeat always earns none. */
export function calculateStars(
  livesRemaining: number,
  startingLives: number,
  thresholds: StarThresholds,
): Stars {
  if (livesRemaining <= 0) return 0;
  const share = livesRemaining / startingLives;
  if (share >= thresholds.threeStars) return 3;
  return share >= thresholds.twoStars ? 2 : 1;
}

export function calculateFinalScore(enemyScore: number, livesRemaining: number): number {
  return enemyScore + livesRemaining * SCORE_PER_LIFE;
}
