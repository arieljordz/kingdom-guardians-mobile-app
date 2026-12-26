import type { LevelDefinition } from '../schemas/level';

export const twinRoads: LevelDefinition = {
  schemaVersion: 1,
  id: 'twin-roads',
  name: 'Twin Roads',
  terrain: 'forest',
  briefing: 'Two roads meet at the old shrine, and trolls have been seen on both.',
  strategy:
    'Both roads join in the middle. Slow the trolls there with Frost and hit them with Mages.',
  startingGold: 480,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: {
    twoStars: 0.5,
    threeStars: 0.9,
  },
  hero: {
    heroId: 'sir-aldric',
    startPosition: {
      x: 0.1,
      y: 0.5,
    },
    canMove: true,
  },
  paths: [
    {
      id: 'north-road',
      movementClass: 'ground',
      waypoints: [
        {
          x: 0,
          y: 0.2,
        },
        {
          x: 0.35,
          y: 0.2,
        },
        {
          x: 0.35,
          y: 0.5,
        },
        {
          x: 0.7,
          y: 0.5,
        },
        {
          x: 0.7,
          y: 0.25,
        },
        {
          x: 1,
          y: 0.25,
        },
      ],
    },
    {
      id: 'south-road',
      movementClass: 'ground',
      waypoints: [
        {
          x: 0,
          y: 0.8,
        },
        {
          x: 0.35,
          y: 0.8,
        },
        {
          x: 0.35,
          y: 0.5,
        },
        {
          x: 0.7,
          y: 0.5,
        },
        {
          x: 0.7,
          y: 0.25,
        },
        {
          x: 1,
          y: 0.25,
        },
      ],
    },
    {
      id: 'sky-route',
      movementClass: 'air',
      waypoints: [
        {
          x: 0,
          y: 0.5,
        },
        {
          x: 0.5,
          y: 0.15,
        },
        {
          x: 1,
          y: 0.5,
        },
      ],
    },
  ],
  buildPads: [
    {
      id: 'pad-1',
      position: {
        x: 0.25,
        y: 0.36,
      },
    },
    {
      id: 'pad-2',
      position: {
        x: 0.25,
        y: 0.64,
      },
    },
    {
      id: 'pad-3',
      position: {
        x: 0.45,
        y: 0.33,
      },
    },
    {
      id: 'pad-4',
      position: {
        x: 0.45,
        y: 0.67,
      },
    },
    {
      id: 'pad-5',
      position: {
        x: 0.58,
        y: 0.33,
      },
    },
    {
      id: 'pad-6',
      position: {
        x: 0.58,
        y: 0.67,
      },
    },
    {
      id: 'pad-7',
      position: {
        x: 0.8,
        y: 0.42,
      },
    },
    {
      id: 'pad-8',
      position: {
        x: 0.8,
        y: 0.1,
      },
    },
    {
      id: 'pad-9',
      position: {
        x: 0.1,
        y: 0.36,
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
          pathId: 'north-road',
          count: 8,
          intervalSeconds: 1,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'south-road',
          count: 8,
          intervalSeconds: 1,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'orc',
          pathId: 'north-road',
          count: 4,
          intervalSeconds: 2,
          delaySeconds: 0,
        },
        {
          enemyId: 'skeleton',
          pathId: 'south-road',
          count: 10,
          intervalSeconds: 0.8,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'troll',
          pathId: 'south-road',
          count: 1,
          intervalSeconds: 1,
          delaySeconds: 0,
        },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 4,
          intervalSeconds: 1.6,
          delaySeconds: 2,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'orc',
          pathId: 'south-road',
          count: 5,
          intervalSeconds: 1.8,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'north-road',
          count: 12,
          intervalSeconds: 0.6,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'troll',
          pathId: 'north-road',
          count: 2,
          intervalSeconds: 5,
          delaySeconds: 0,
        },
        {
          enemyId: 'troll',
          pathId: 'south-road',
          count: 1,
          intervalSeconds: 5,
          delaySeconds: 3,
        },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 5,
          intervalSeconds: 1.4,
          delaySeconds: 1,
        },
      ],
    },
  ],
};
