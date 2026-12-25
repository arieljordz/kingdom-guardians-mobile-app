import { z } from 'zod';

import {
  contentBase,
  MAX_RESISTANCE,
  movementClassSchema,
  nonNegativeInt,
  positiveInt,
  positiveNumber,
} from './common';

const resistance = z.number().min(0).max(MAX_RESISTANCE);

export const enemySchema = z.strictObject({
  ...contentBase,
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
});

export type EnemyDefinition = z.infer<typeof enemySchema>;
