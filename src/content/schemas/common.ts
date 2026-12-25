import { z } from 'zod';

export const CONTENT_SCHEMA_VERSION = 1;
export const MAX_RESISTANCE = 0.9;

export const idSchema = z
  .string()
  .regex(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, 'IDs must be lowercase kebab-case');

export const normalizedPointSchema = z.strictObject({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
});

export const movementClassSchema = z.enum(['ground', 'air']);
export const damageTypeSchema = z.enum(['physical', 'magic', 'explosive', 'true']);

export const positiveNumber = z.number().positive();
export const positiveInt = z.number().int().positive();
export const nonNegativeInt = z.number().int().nonnegative();
export const nonNegativeNumber = z.number().nonnegative();
export const fraction = z.number().min(0).max(1);

export const contentBase = {
  schemaVersion: z.literal(CONTENT_SCHEMA_VERSION),
  id: idSchema,
  name: z.string().min(1),
};

export type NormalizedPoint = z.infer<typeof normalizedPointSchema>;
export type DamageType = z.infer<typeof damageTypeSchema>;
export type MovementClass = z.infer<typeof movementClassSchema>;
