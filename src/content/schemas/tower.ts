import { z } from 'zod';

import {
  contentBase,
  damageTypeSchema,
  fraction,
  movementClassSchema,
  positiveInt,
  positiveNumber,
} from './common';

export const TOWER_TIER_COUNT = 3;

const slowSchema = z.strictObject({
  fraction,
  durationSeconds: positiveNumber,
});

const towerTierSchema = z.strictObject({
  /** Build cost for the first tier, upgrade cost for later tiers. */
  cost: positiveInt,
  damage: positiveNumber,
  cooldownSeconds: positiveNumber,
  range: positiveNumber,
  areaRadius: positiveNumber.optional(),
  slow: slowSchema.optional(),
});

export const towerSchema = z.strictObject({
  ...contentBase,
  description: z.string().min(1),
  damageType: damageTypeSchema,
  targets: z.array(movementClassSchema).min(1),
  /** Map units per second. */
  projectileSpeed: positiveNumber,
  tiers: z.array(towerTierSchema).length(TOWER_TIER_COUNT),
});

export type TowerTier = z.infer<typeof towerTierSchema>;
export type TowerDefinition = z.infer<typeof towerSchema>;
