import type { BattleDefinition, EndlessRules } from '@/content/schemas/endless';
import type { SpawnGroup, WaveDefinition } from '@/content/schemas/level';

export interface BattleWave extends WaveDefinition {
  readonly healthMultiplier: number;
  /** Lives given back when the wave is complete. */
  readonly livesReward: number;
}

const ENDLESS_WAVE_PREFIX = 'wave-';

/** How many waves a growth rule has been active for, counting its first one. */
function countGrowingWaves(waveNumber: number, fromWave: number): number {
  return Math.max(waveNumber - fromWave + 1, 0);
}

function grow(group: SpawnGroup, multiplier: number): SpawnGroup {
  return {
    ...group,
    count: Math.round(group.count * multiplier),
    intervalSeconds: group.intervalSeconds / multiplier,
  };
}

/** The same number always gives the same wave. */
export function createEndlessWave(rules: EndlessRules, waveNumber: number): BattleWave {
  const { patterns, bossWave, countGrowth, healthGrowth, countdownSeconds } = rules;
  const multiplier = Math.min(
    1 + countGrowth.perWave * countGrowingWaves(waveNumber, countGrowth.fromWave),
    countGrowth.maxMultiplier,
  );
  const isBossWave = waveNumber % bossWave.every === 0;
  const open = patterns.filter(
    ({ fromWave, untilWave = Infinity }) => fromWave <= waveNumber && waveNumber <= untilWave,
  );
  const pattern = open[(waveNumber - 1) % open.length];
  if (!pattern) throw new Error(`No pattern for wave ${waveNumber}`);
  const crowd = (isBossWave ? bossWave.escorts : pattern.groups).map((group) =>
    grow(group, multiplier),
  );
  return {
    id: `${ENDLESS_WAVE_PREFIX}${waveNumber}`,
    countdownSeconds,
    groups: isBossWave ? [bossWave.boss, ...crowd] : crowd,
    healthMultiplier:
      (1 + healthGrowth.perWave) ** countGrowingWaves(waveNumber, healthGrowth.fromWave),
    livesReward: isBossWave ? bossWave.livesReward : 0,
  };
}

/** A wave by its number from 1, or undefined after the last one. Endless battles have no last one. */
export function getBattleWave(
  battle: BattleDefinition,
  waveNumber: number,
): BattleWave | undefined {
  if (battle.endless) return createEndlessWave(battle.endless.rules, waveNumber);
  const wave = battle.waves[waveNumber - 1];
  return wave && { ...wave, healthMultiplier: 1, livesReward: 0 };
}

export function findWaveNumber(battle: BattleDefinition, waveId: string): number {
  if (battle.endless) return Number(waveId.slice(ENDLESS_WAVE_PREFIX.length));
  return battle.waves.findIndex(({ id }) => id === waveId) + 1;
}

/** Null when the battle goes on until the kingdom falls. */
export function countBattleWaves(battle: BattleDefinition): number | null {
  return battle.endless ? null : battle.waves.length;
}

/** Every group that can appear, in order of first appearance. */
export function getBattleGroups(battle: BattleDefinition): readonly SpawnGroup[] {
  if (!battle.endless) return battle.waves.flatMap(({ groups }) => groups);
  const { patterns, bossWave } = battle.endless.rules;
  return [...patterns.flatMap(({ groups }) => groups), bossWave.boss, ...bossWave.escorts];
}
