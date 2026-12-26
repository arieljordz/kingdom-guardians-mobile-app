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

/** The next level to play, or null before the first battle and once everything is complete. */
export function getContinueLevelId(
  campaignOrder: readonly string[],
  levels: ReadonlyMap<string, LevelProgress>,
): string | null {
  const hasPlayed = Array.from(levels.values()).some((level) => level.attempts > 0);
  if (!hasPlayed) return null;
  const isNext = (id: string) => {
    const level = levels.get(id);
    return level !== undefined && level.isUnlocked && !level.isCompleted;
  };
  return campaignOrder.find(isNext) ?? null;
}

/** A world opens together with its first level. */
export function isWorldUnlocked(
  levelIds: readonly string[],
  levels: ReadonlyMap<string, LevelProgress>,
): boolean {
  return levelIds.some((id) => levels.get(id)?.isUnlocked);
}

/** Totals for a group of levels, such as a world. */
export function summarizeLevels(
  levelIds: readonly string[],
  levels: ReadonlyMap<string, LevelProgress>,
) {
  const played = levelIds.flatMap((id) => levels.get(id) ?? []);
  return {
    totalLevels: levelIds.length,
    completedLevels: played.filter((level) => level.isCompleted).length,
    stars: played.reduce((total, level) => total + level.bestStars, 0),
  };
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
