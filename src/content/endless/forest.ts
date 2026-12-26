import type { EndlessMapDefinition } from '../schemas/endless';
import type { SpawnGroup } from '../schemas/level';

/** Count, seconds between enemies, and seconds after the group before it. */
function road(enemyId: string, count: number, interval: number, delay = 1): SpawnGroup {
  return { enemyId, pathId: 'main-road', count, intervalSeconds: interval, delaySeconds: delay };
}

function sky(count: number, interval: number, delay = 1): SpawnGroup {
  return { ...road('flying-monster', count, interval, delay), pathId: 'sky-route' };
}

export const endlessForest: EndlessMapDefinition = {
  schemaVersion: 1,
  id: 'endless-enchanted-forest',
  worldId: 'enchanted-forest',
  levelId: 'guardian-grove',
  name: 'Endless Forest',
  briefing:
    'The forest sends wave after wave, and each is stronger than the last. Hold the grove for as long as you can.',
  strategy:
    'Reinforce your best towers once they reach level 3. Start waves early for extra gold, and save Shield Wall for the Forest Guardian every tenth wave.',
  startingGold: 500,
  badgeWaves: [10, 20, 30],
  rules: {
    countdownSeconds: 10,
    patterns: [
      { fromWave: 1, untilWave: 4, groups: [road('goblin', 12, 0.8, 0)] },
      { fromWave: 2, untilWave: 6, groups: [road('skeleton', 12, 0.6, 0), road('orc', 3, 1.6)] },
      { fromWave: 3, untilWave: 8, groups: [sky(7, 0.9, 0), road('goblin', 14, 0.5)] },
      { fromWave: 5, groups: [road('orc', 7, 1.2, 0), sky(5, 1)] },
      { fromWave: 6, groups: [road('skeleton', 26, 0.35, 0), road('goblin', 14, 0.3)] },
      { fromWave: 7, groups: [road('troll', 3, 2, 0), road('skeleton', 16, 0.4)] },
      { fromWave: 9, groups: [road('goblin', 26, 0.3, 0), sky(5, 1.2), road('orc', 5, 1)] },
      { fromWave: 11, groups: [road('troll', 4, 1.6, 0), sky(5, 1.4), road('skeleton', 18, 0.35)] },
    ],
    bossWave: {
      every: 10,
      boss: road('forest-guardian', 1, 1, 0),
      escorts: [road('goblin', 16, 0.5, 4), road('orc', 4, 1.4)],
      livesReward: 1,
    },
    countGrowth: { fromWave: 7, perWave: 0.05, maxMultiplier: 1.8 },
    healthGrowth: { fromWave: 8, perWave: 0.11 },
    earlyStartGoldPerSecond: 2,
    reinforcement: {
      damageFraction: 0.1,
      costShare: 0.4,
      costGrowth: 1.1,
      slowSeconds: 0.1,
      maxExtraSlowSeconds: 1,
    },
  },
};
