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

/** A place where towers freeze again and again while a wave is running, after a warning. */
const hazardSchema = z.strictObject({
  id: idSchema,
  name: z.string().min(1),
  position: normalizedPointSchema,
  radius: positiveNumber,
  /** Time from the start of a wave, or from the last strike, to the next warning. */
  cooldownSeconds: positiveNumber,
  warningSeconds: positiveNumber,
  freezeSeconds: positiveNumber,
});

/** Decides the ground and scenery. It has no effect on the rules. */
export const terrainSchema = z.enum(['forest', 'desert', 'snow', 'volcano']);

export const spawnGroupSchema = z.strictObject({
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
  terrain: terrainSchema,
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
  hazards: z.array(hazardSchema).min(1).optional(),
  waves: z.array(waveSchema).min(3).max(6),
});

export type LevelDefinition = z.infer<typeof levelSchema>;
export type SpawnGroup = z.infer<typeof spawnGroupSchema>;
export type WaveDefinition = z.infer<typeof waveSchema>;
export type Terrain = z.infer<typeof terrainSchema>;
export type HazardDefinition = z.infer<typeof hazardSchema>;
export type BuildPadDefinition = z.infer<typeof buildPadSchema>;
export type EnemyPathDefinition = z.infer<typeof enemyPathSchema>;
