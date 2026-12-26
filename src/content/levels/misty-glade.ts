import type { LevelDefinition } from '../schemas/level';

export const mistyGlade: LevelDefinition = {
  schemaVersion: 1,
  id: 'misty-glade',
  name: 'Misty Glade',
  terrain: 'forest',
  briefing: 'Winged beasts ride the mist and ignore the road. Cannons cannot reach them.',
  strategy: 'Keep Archers or Mages near the middle, where the flying path crosses the road.',
  startingGold: 400,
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
      y: 0.75,
    },
    canMove: true,
  },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        {
          x: 0.15,
          y: 0,
        },
        {
          x: 0.15,
          y: 0.5,
        },
        {
          x: 0.45,
          y: 0.5,
        },
        {
          x: 0.45,
          y: 0.2,
        },
        {
          x: 0.75,
          y: 0.2,
        },
        {
          x: 0.75,
          y: 0.78,
        },
        {
          x: 0.35,
          y: 0.78,
        },
        {
          x: 0.35,
          y: 1,
        },
      ],
    },
    {
      id: 'sky-route',
      movementClass: 'air',
      waypoints: [
        {
          x: 0,
          y: 0.3,
        },
        {
          x: 0.5,
          y: 0.35,
        },
        {
          x: 1,
          y: 0.6,
        },
      ],
    },
  ],
  buildPads: [
    {
      id: 'pad-1',
      position: {
        x: 0.25,
        y: 0.32,
      },
    },
    {
      id: 'pad-2',
      position: {
        x: 0.36,
        y: 0.34,
      },
    },
    {
      id: 'pad-3',
      position: {
        x: 0.55,
        y: 0.4,
      },
    },
    {
      id: 'pad-4',
      position: {
        x: 0.65,
        y: 0.36,
      },
    },
    {
      id: 'pad-5',
      position: {
        x: 0.6,
        y: 0.63,
      },
    },
    {
      id: 'pad-6',
      position: {
        x: 0.4,
        y: 0.63,
      },
    },
    {
      id: 'pad-7',
      position: {
        x: 0.85,
        y: 0.5,
      },
    },
    {
      id: 'pad-8',
      position: {
        x: 0.5,
        y: 0.92,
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
          count: 10,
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
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 8,
          intervalSeconds: 1,
          delaySeconds: 0,
        },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 3,
          intervalSeconds: 2,
          delaySeconds: 2,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'orc',
          pathId: 'main-road',
          count: 4,
          intervalSeconds: 2.2,
          delaySeconds: 0,
        },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 5,
          intervalSeconds: 1.5,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 14,
          intervalSeconds: 0.7,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 8,
          intervalSeconds: 0.6,
          delaySeconds: 2,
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
          count: 5,
          intervalSeconds: 2,
          delaySeconds: 0,
        },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 6,
          intervalSeconds: 1.5,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 8,
          intervalSeconds: 0.7,
          delaySeconds: 1,
        },
      ],
    },
  ],
};
