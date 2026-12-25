import type { TowerDefinition } from '@/content/schemas/tower';

export interface BuildOption {
  readonly tower: TowerDefinition;
  readonly cost: number;
  /** Zero when the player can afford the tower. */
  readonly missingGold: number;
}

export function getBuildOptions(
  towers: readonly TowerDefinition[],
  gold: number,
  allowedTowerIds?: readonly string[],
): BuildOption[] {
  return towers
    .filter((tower) => !allowedTowerIds || allowedTowerIds.includes(tower.id))
    .map((tower) => {
      const cost = tower.tiers[0]?.cost ?? 0;
      return { tower, cost, missingGold: Math.max(cost - gold, 0) };
    });
}
