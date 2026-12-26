import { z } from 'zod';

import {
  contentBase,
  MAX_RESISTANCE,
  fraction,
  movementClassSchema,
  nonNegativeInt,
  positiveInt,
  positiveNumber,
} from './common';

const resistance = z.number().min(0).max(MAX_RESISTANCE);

/** A warned attack that stops nearby towers from firing. */
const specialAttackSchema = z.strictObject({
  name: z.string().min(1),
  radius: positiveNumber,
  /** How long the warning shows before the attack lands. */
  windupSeconds: positiveNumber,
  stunSeconds: positiveNumber,
  cooldownSeconds: positiveNumber,
  enragedCooldownSeconds: positiveNumber,
  enragedBelowHealthFraction: fraction,
});

/** The enemy digs in and out while it walks. Nothing can hit or hold it underground. */
const burrowSchema = z.strictObject({
  surfaceSeconds: positiveNumber,
  undergroundSeconds: positiveNumber,
});

export const enemySchema = z.strictObject({
  ...contentBase,
  /** Shown in the briefing: what it does and how to counter it. */
  description: z.string().min(1),
  movementClass: movementClassSchema,
  isBoss: z.boolean(),
  maxHealth: positiveNumber,
  speed: positiveNumber,
  resistances: z.strictObject({
    physical: resistance,
    magic: resistance,
    explosive: resistance,
  }),
  goldReward: nonNegativeInt,
  leakDamage: positiveInt,
  contactAttack: z
    .strictObject({
      damage: positiveNumber,
      cooldownSeconds: positiveNumber,
      range: positiveNumber,
    })
    .optional(),
  special: specialAttackSchema.optional(),
  burrow: burrowSchema.optional(),
  /** Frost still damages these enemies. */
  isImmuneToSlow: z.boolean().optional(),
});

export type EnemyDefinition = z.infer<typeof enemySchema>;
