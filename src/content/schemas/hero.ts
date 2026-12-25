import { z } from 'zod';

import {
  contentBase,
  damageTypeSchema,
  fraction,
  idSchema,
  movementClassSchema,
  positiveNumber,
} from './common';

const abilityBase = {
  id: idSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  radius: positiveNumber,
  durationSeconds: positiveNumber,
  cooldownSeconds: positiveNumber,
};

const abilitySchema = z.discriminatedUnion('effect', [
  z.strictObject({
    ...abilityBase,
    effect: z.literal('hold-ground-enemies'),
    bossSlowFraction: fraction,
  }),
  z.strictObject({
    ...abilityBase,
    effect: z.literal('boost-tower-attack-speed'),
    attackSpeedBonus: positiveNumber,
  }),
]);

export const heroSchema = z.strictObject({
  ...contentBase,
  maxHealth: positiveNumber,
  speed: positiveNumber,
  respawnSeconds: positiveNumber,
  attack: z.strictObject({
    damage: positiveNumber,
    damageType: damageTypeSchema,
    cooldownSeconds: positiveNumber,
    range: positiveNumber,
    targets: z.array(movementClassSchema).min(1),
  }),
  abilities: z.array(abilitySchema).min(1),
});

export type HeroAbility = z.infer<typeof abilitySchema>;
export type HeroDefinition = z.infer<typeof heroSchema>;
