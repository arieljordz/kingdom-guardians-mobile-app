import { z } from 'zod';

import {
  contentBase,
  fraction,
  idSchema,
  nonNegativeInt,
  nonNegativeNumber,
  positiveInt,
  positiveNumber,
} from './common';
import { spawnGroupSchema, type LevelDefinition } from './level';

/** One mix of enemies. Waves take turns between the patterns open to them. */
const wavePatternSchema = z.strictObject({
  fromWave: positiveInt,
  /** The last wave that uses it. Omit to keep it for the whole run. */
  untilWave: positiveInt.optional(),
  groups: z.array(spawnGroupSchema).min(1),
});

/** Decides every wave from its number, so all runs of a map are the same. */
export const endlessRulesSchema = z.strictObject({
  countdownSeconds: nonNegativeNumber,
  patterns: z.array(wavePatternSchema).min(1),
  bossWave: z.strictObject({
    /** Every how many waves the boss comes. */
    every: positiveInt,
    boss: spawnGroupSchema,
    escorts: z.array(spawnGroupSchema),
    livesReward: nonNegativeInt,
  }),
  /** More enemies in the same time, up to a limit. Bosses stay alone. */
  countGrowth: z.strictObject({
    fromWave: positiveInt,
    perWave: fraction,
    maxMultiplier: z.number().min(1),
  }),
  /** Compound growth without a limit, so that every run ends. */
  healthGrowth: z.strictObject({ fromWave: positiveInt, perWave: positiveNumber }),
  /** Paid for each second of the countdown that the player skips. */
  earlyStartGoldPerSecond: nonNegativeNumber,
  /** What gold buys once a tower has its highest level. */
  reinforcement: z.strictObject({
    /** Share of the highest level's damage added each time. */
    damageFraction: positiveNumber,
    /** Price of the first one, as a share of the last upgrade's cost. */
    costShare: positiveNumber,
    /** Each one costs this many times the one before. */
    costGrowth: z.number().min(1),
    slowSeconds: nonNegativeNumber,
    maxExtraSlowSeconds: nonNegativeNumber,
  }),
});

export const endlessMapSchema = z.strictObject({
  ...contentBase,
  worldId: idSchema,
  /** The level whose roads, pads and hero this map uses. */
  levelId: idSchema,
  briefing: z.string().min(1),
  strategy: z.string().min(1),
  startingGold: nonNegativeInt,
  /** Completing these waves earns a badge. */
  badgeWaves: z.array(positiveInt).min(1),
  rules: endlessRulesSchema,
});

export type EndlessRules = z.infer<typeof endlessRulesSchema>;
export type EndlessMapDefinition = z.infer<typeof endlessMapSchema>;

/**
 * Anything that can be played. Endless battles have rules and no authored waves, so read waves
 * through `domain/waves.ts` instead of `waves`.
 */
export type BattleDefinition = LevelDefinition & {
  readonly endless?: { readonly rules: EndlessRules; readonly badgeWaves: readonly number[] };
};
