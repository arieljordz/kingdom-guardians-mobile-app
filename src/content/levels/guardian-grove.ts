import type { LevelDefinition } from '../schemas/level';

export const guardianGrove: LevelDefinition = {
  schemaVersion: 1,
  id: 'guardian-grove',
  name: "Guardian's Grove",
  terrain: 'forest',
  briefing:
    'The Forest Guardian has turned against the kingdom. Hold the last road before the castle.',
  strategy:
    "Spread your towers out, so Root Slam cannot stop them all. Save Shield Wall for the boss's warning.",
  startingGold: 500,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: {
    twoStars: 0.5,
    threeStars: 0.9,
  },
  hero: {
    heroId: 'sir-aldric',
    startPosition: {
      x: 0.5,
      y: 0.92,
    },
    canMove: true,
  },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        {
          x: 0,
          y: 0.15,
        },
        {
          x: 0.85,
          y: 0.15,
        },
        {
          x: 0.85,
          y: 0.45,
        },
        {
          x: 0.15,
          y: 0.45,
        },
        {
          x: 0.15,
          y: 0.8,
        },
        {
          x: 1,
          y: 0.8,
        },
      ],
    },
    {
      id: 'sky-route',
      movementClass: 'air',
      waypoints: [
        {
          x: 0,
          y: 0.62,
        },
        {
          x: 1,
          y: 0.3,
        },
      ],
    },
  ],
  buildPads: [
    {
      id: 'pad-1',
      position: {
        x: 0.25,
        y: 0.3,
      },
    },
    {
      id: 'pad-2',
      position: {
        x: 0.45,
        y: 0.3,
      },
    },
    {
      id: 'pad-3',
      position: {
        x: 0.65,
        y: 0.3,
      },
    },
    {
      id: 'pad-4',
      position: {
        x: 0.35,
        y: 0.625,
      },
    },
    {
      id: 'pad-5',
      position: {
        x: 0.55,
        y: 0.625,
      },
    },
    {
      id: 'pad-6',
      position: {
        x: 0.75,
        y: 0.625,
      },
    },
    {
      id: 'pad-7',
      position: {
        x: 0.93,
        y: 0.3,
      },
    },
    {
      id: 'pad-8',
      position: {
        x: 0.07,
        y: 0.62,
      },
    },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 12,
          intervalSeconds: 0.8,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 12,
          intervalSeconds: 0.7,
          delaySeconds: 0,
        },
        {
          enemyId: 'orc',
          pathId: 'main-road',
          count: 4,
          intervalSeconds: 2,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 8,
          intervalSeconds: 1.2,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 12,
          intervalSeconds: 0.6,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'troll',
          pathId: 'main-road',
          count: 3,
          intervalSeconds: 4,
          delaySeconds: 0,
        },
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 10,
          intervalSeconds: 0.7,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'orc',
          pathId: 'main-road',
          count: 8,
          intervalSeconds: 1.5,
          delaySeconds: 0,
        },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 8,
          intervalSeconds: 1,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-6',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'forest-guardian',
          pathId: 'main-road',
          count: 1,
          intervalSeconds: 1,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 12,
          intervalSeconds: 1.2,
          delaySeconds: 4,
        },
        {
          enemyId: 'orc',
          pathId: 'main-road',
          count: 4,
          intervalSeconds: 2,
          delaySeconds: 2,
        },
      ],
    },
  ],
};
