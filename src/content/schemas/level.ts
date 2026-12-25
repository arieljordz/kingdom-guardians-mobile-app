import { z } from 'zod';

import {
  contentBase,
  fraction,
  idSchema,
  movementClassSchema,
  nonNegativeInt,
  nonNegativeNumber,
  normalizedPointSchema,
  positiveInt,
  positiveNumber,
} from './common';

const enemyPathSchema = z.strictObject({
  id: idSchema,
  movementClass: movementClassSchema,
  waypoints: z.array(normalizedPointSchema).min(2),
});

const buildPadSchema = z.strictObject({
  id: idSchema,
  position: normalizedPointSchema,
  /** Omit to allow every tower. */
  allowedTowerIds: z.array(idSchema).min(1).optional(),
});

const spawnGroupSchema = z.strictObject({
  enemyId: idSchema,
  pathId: idSchema,
  count: positiveInt,
  intervalSeconds: positiveNumber,
  /** Delay after the previous group finishes spawning, or after the wave starts. */
  delaySeconds: nonNegativeNumber,
});

const waveSchema = z.strictObject({
  id: idSchema,
  /** Ignored for the first wave, which the player starts. */
  countdownSeconds: nonNegativeNumber,
  groups: z.array(spawnGroupSchema).min(1),
});

export const levelSchema = z.strictObject({
  ...contentBase,
  briefing: z.string().min(1),
  /** Advice shown before the battle. */
  strategy: z.string().min(1).optional(),
  /** Shows step-by-step tips until the level is completed. */
  hasTutorial: z.boolean().optional(),
  startingGold: nonNegativeInt,
  startingLives: positiveInt,
  sellRefundFraction: fraction,
  starThresholds: z
    .strictObject({ twoStars: fraction, threeStars: fraction })
    .refine((stars) => stars.twoStars < stars.threeStars, 'twoStars must be below threeStars'),
  hero: z.strictObject({
    heroId: idSchema,
    startPosition: normalizedPointSchema,
    canMove: z.boolean(),
  }),
  paths: z.array(enemyPathSchema).min(1),
  buildPads: z.array(buildPadSchema).min(6).max(10),
  waves: z.array(waveSchema).min(3).max(6),
});

export type LevelDefinition = z.infer<typeof levelSchema>;
export type BuildPadDefinition = z.infer<typeof buildPadSchema>;
export type EnemyPathDefinition = z.infer<typeof enemyPathSchema>;
