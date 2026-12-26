import type { LevelDefinition } from '../schemas/level';

export const millCrossing: LevelDefinition = {
  schemaVersion: 1,
  id: 'mill-crossing',
  name: 'Mill Crossing',
  terrain: 'forest',
  briefing:
    'Armored orcs are marching on the mill. Arrows barely scratch them, but magic cuts through.',
  strategy: 'Put a Mage where the road turns, and let Archers finish the lighter goblins.',
  startingGold: 320,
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
      y: 0.9,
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
          y: 0.75,
        },
        {
          x: 0.22,
          y: 0.75,
        },
        {
          x: 0.22,
          y: 0.3,
        },
        {
          x: 0.5,
          y: 0.3,
        },
        {
          x: 0.5,
          y: 0.75,
        },
        {
          x: 0.78,
          y: 0.75,
        },
        {
          x: 0.78,
          y: 0.25,
        },
        {
          x: 1,
          y: 0.25,
        },
      ],
    },
  ],
  buildPads: [
    {
      id: 'pad-1',
      position: {
        x: 0.13,
        y: 0.55,
      },
    },
    {
      id: 'pad-2',
      position: {
        x: 0.33,
        y: 0.47,
      },
    },
    {
      id: 'pad-3',
      position: {
        x: 0.42,
        y: 0.5,
      },
    },
    {
      id: 'pad-4',
      position: {
        x: 0.36,
        y: 0.13,
      },
    },
    {
      id: 'pad-5',
      position: {
        x: 0.6,
        y: 0.5,
      },
    },
    {
      id: 'pad-6',
      position: {
        x: 0.69,
        y: 0.55,
      },
    },
    {
      id: 'pad-7',
      position: {
        x: 0.64,
        y: 0.9,
      },
    },
    {
      id: 'pad-8',
      position: {
        x: 0.88,
        y: 0.42,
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
          count: 8,
          intervalSeconds: 1.2,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 6,
          intervalSeconds: 1,
          delaySeconds: 0,
        },
        {
          enemyId: 'orc',
          pathId: 'main-road',
          count: 2,
          intervalSeconds: 3,
          delaySeconds: 2,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 10,
          intervalSeconds: 0.9,
          delaySeconds: 0,
        },
        {
          enemyId: 'orc',
          pathId: 'main-road',
          count: 3,
          intervalSeconds: 2.5,
          delaySeconds: 2,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 10,
          intervalSeconds: 0.7,
          delaySeconds: 0,
        },
        {
          enemyId: 'orc',
          pathId: 'main-road',
          count: 6,
          intervalSeconds: 2,
          delaySeconds: 3,
        },
      ],
    },
  ],
};
