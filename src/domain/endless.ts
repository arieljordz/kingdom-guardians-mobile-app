import type { EndlessRules } from '@/content/schemas/endless';
import type { TowerTier } from '@/content/schemas/tower';

import type { LevelProgress } from './progression';

type ReinforcementRules = EndlessRules['reinforcement'];

/** How far a run got. Unlike a level, a run has no stars and ends in defeat or by leaving. */
export interface EndlessResult {
  readonly outcome: 'endless';
  readonly mapId: string;
  readonly wavesCompleted: number;
  /** From defeated enemies only. Lives do not count, or leaving early would pay. */
  readonly score: number;
}

export interface EndlessRecord {
  readonly mapId: string;
  readonly bestWaves: number;
  /** The highest score among the runs with the most waves. */
  readonly bestScore: number;
}

/** More waves always win. The score only decides between equal ones. */
export function isNewRecord(result: EndlessResult, record: EndlessRecord | undefined): boolean {
  if (!record) return result.wavesCompleted > 0;
  return (
    result.wavesCompleted > record.bestWaves ||
    (result.wavesCompleted === record.bestWaves && result.score > record.bestScore)
  );
}

/** An endless map opens when every level of its world is complete. */
export function isEndlessUnlocked(
  worldLevelIds: readonly string[],
  levels: ReadonlyMap<string, LevelProgress>,
): boolean {
  return worldLevelIds.every((id) => levels.get(id)?.isCompleted);
}

/** The highest level's stats with every reinforcement so far. */
export function reinforceTier(
  tier: TowerTier,
  reinforcements: number,
  rules: ReinforcementRules,
): TowerTier {
  if (reinforcements === 0) return tier;
  const extraSlow = Math.min(reinforcements * rules.slowSeconds, rules.maxExtraSlowSeconds);
  return {
    ...tier,
    damage: tier.damage * (1 + reinforcements * rules.damageFraction),
    ...(tier.slow && {
      slow: { ...tier.slow, durationSeconds: tier.slow.durationSeconds + extraSlow },
    }),
  };
}

/** What the next reinforcement costs a tower that already has some. */
export function getReinforcementCost(
  highestTier: TowerTier,
  reinforcements: number,
  rules: ReinforcementRules,
): number {
  return Math.round(highestTier.cost * rules.costShare * rules.costGrowth ** reinforcements);
}
