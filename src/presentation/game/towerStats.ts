import type { TowerDefinition, TowerTier } from '@/content/schemas/tower';
import type { IconName } from '@/presentation/theme';

export interface TowerStat {
  readonly icon: IconName;
  readonly label: string;
  readonly value: string;
  /** What the next upgrade changes it to, or null if it stays the same. */
  readonly next: string | null;
}

const STATS: readonly {
  icon: IconName;
  label: string;
  read: (tier: TowerTier) => string | null;
}[] = [
  { icon: 'damage', label: 'Damage', read: (tier) => formatNumber(tier.damage) },
  {
    icon: 'cooldown',
    label: 'Shots per second',
    read: (tier) => (1 / tier.cooldownSeconds).toFixed(2),
  },
  { icon: 'range', label: 'Range', read: (tier) => `${tier.range}` },
  {
    icon: 'effects',
    label: 'Blast radius',
    read: (tier) => (tier.areaRadius === undefined ? null : `${tier.areaRadius}`),
  },
  {
    icon: 'effects',
    label: 'Slows by',
    read: (tier) => (tier.slow ? `${Math.round(tier.slow.fraction * 100)}%` : null),
  },
];

/** Only reinforcing changes it, so only towers that can be reinforced show it. */
const SLOW_TIME: (typeof STATS)[number] = {
  icon: 'cooldown',
  label: 'Slow lasts',
  read: (tier) => (tier.slow ? `${formatNumber(tier.slow.durationSeconds)}s` : null),
};

function formatNumber(value: number): string {
  return `${Math.round(value * 10) / 10}`;
}

/** Stats next to what they become. */
export function compareTiers(
  tier: TowerTier,
  nextTier: TowerTier | undefined,
  isReinforcement = false,
): TowerStat[] {
  return (isReinforcement ? [...STATS, SLOW_TIME] : STATS).flatMap(({ icon, label, read }) => {
    const value = read(tier);
    if (value === null) return [];
    const next = nextTier ? read(nextTier) : null;
    return { icon, label, value, next: next === value ? null : next };
  });
}

/** A tower's stats at a level from 1 to 3, next to what the following level offers. */
export function getTowerStatList(definition: TowerDefinition, level: number): TowerStat[] {
  const tier = definition.tiers[level - 1];
  return tier ? compareTiers(tier, definition.tiers[level]) : [];
}
