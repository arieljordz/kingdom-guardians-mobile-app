import type { BuildPadDefinition } from '@/content/schemas/level';
import type { TowerDefinition } from '@/content/schemas/tower';
import type { TowerSnapshot } from '@/engine/snapshot';
import type { Selection } from '@/store/battlefieldStore';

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

/** Pads that accept the tower chosen from the build bar. Empty when none is chosen. */
export function getOpenPadIds(
  pads: readonly BuildPadDefinition[],
  towers: readonly TowerSnapshot[],
  selection: Selection | null,
): ReadonlySet<string> {
  if (selection?.type !== 'tower') return new Set();
  const { towerDefinitionId } = selection;
  return new Set(
    pads
      .filter(
        (pad) =>
          !towers.some((tower) => tower.padId === pad.id) &&
          (!pad.allowedTowerIds || pad.allowedTowerIds.includes(towerDefinitionId)),
      )
      .map((pad) => pad.id),
  );
}
