import type { Stars } from './scoring';

export interface LevelResult {
  readonly levelId: string;
  readonly outcome: 'victory' | 'defeat';
  readonly stars: Stars;
  readonly score: number;
  readonly livesRemaining: number;
}

export interface LevelProgress {
  readonly levelId: string;
  readonly isUnlocked: boolean;
  readonly isCompleted: boolean;
  readonly bestStars: number;
  readonly bestScore: number;
  readonly bestLivesRemaining: number;
  readonly attempts: number;
}

/** Completing a level unlocks the one after it in campaign order. */
export function getNextLevelId(campaignOrder: readonly string[], levelId: string): string | null {
  const index = campaignOrder.indexOf(levelId);
  return index === -1 ? null : (campaignOrder[index + 1] ?? null);
}

/** Every level that should be open: the first one, and each one after a completed level. */
export function getUnlockedLevelIds(
  campaignOrder: readonly string[],
  completedLevelIds: ReadonlySet<string>,
): string[] {
  return campaignOrder.filter((_, index) => {
    const previous = campaignOrder[index - 1];
    return previous === undefined || completedLevelIds.has(previous);
  });
}
