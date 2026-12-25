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
  { icon: 'damage', label: 'Damage', read: (tier) => `${tier.damage}` },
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

/** A tower's stats at a level from 1 to 3, next to what the following level offers. */
export function getTowerStatList(definition: TowerDefinition, level: number): TowerStat[] {
  const tier = definition.tiers[level - 1];
  const nextTier = definition.tiers[level];
  if (!tier) return [];
  return STATS.flatMap(({ icon, label, read }) => {
    const value = read(tier);
    if (value === null) return [];
    const next = nextTier ? read(nextTier) : null;
    return { icon, label, value, next: next === value ? null : next };
  });
}
