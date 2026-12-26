import type { LevelDefinition } from '../schemas/level';

export const caravanCrossing: LevelDefinition = {
  schemaVersion: 1,
  id: 'caravan-crossing',
  name: 'Caravan Crossing',
  terrain: 'desert',
  briefing: 'Raiders strike the caravan route from two sides. Both roads meet before the well.',
  strategy:
    'Guard the place where the roads join first, then add a tower on each side to weaken the raiders early.',
  startingGold: 800,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.55, y: 0.88 }, canMove: true },
  paths: [
    {
      id: 'north-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.22 },
        { x: 0.4, y: 0.22 },
        { x: 0.4, y: 0.52 },
        { x: 0.7, y: 0.52 },
        { x: 0.7, y: 0.8 },
        { x: 1, y: 0.8 },
      ],
    },
    {
      id: 'south-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.8 },
        { x: 0.4, y: 0.8 },
        { x: 0.4, y: 0.52 },
        { x: 0.7, y: 0.52 },
        { x: 0.7, y: 0.8 },
        { x: 1, y: 0.8 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.3, y: 0.37 } },
    { id: 'pad-2', position: { x: 0.3, y: 0.65 } },
    { id: 'pad-3', position: { x: 0.5, y: 0.37 } },
    { id: 'pad-4', position: { x: 0.5, y: 0.67 } },
    { id: 'pad-5', position: { x: 0.6, y: 0.67 } },
    { id: 'pad-6', position: { x: 0.62, y: 0.37 } },
    { id: 'pad-7', position: { x: 0.8, y: 0.65 } },
    { id: 'pad-8', position: { x: 0.12, y: 0.37 } },
    { id: 'pad-9', position: { x: 0.12, y: 0.65 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'jackal',
          pathId: 'north-road',
          count: 9,
          intervalSeconds: 0.95,
          delaySeconds: 0,
        },
        {
          enemyId: 'jackal',
          pathId: 'south-road',
          count: 9,
          intervalSeconds: 0.95,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'sand-raider',
          pathId: 'north-road',
          count: 7,
          intervalSeconds: 1.45,
          delaySeconds: 0,
        },
        {
          enemyId: 'skeleton',
          pathId: 'south-road',
          count: 15,
          intervalSeconds: 0.65,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'burrower',
          pathId: 'south-road',
          count: 4,
          intervalSeconds: 2.15,
          delaySeconds: 0,
        },
        {
          enemyId: 'sand-raider',
          pathId: 'north-road',
          count: 5,
          intervalSeconds: 1.6,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'troll',
          pathId: 'north-road',
          count: 3,
          intervalSeconds: 3.75,
          delaySeconds: 0,
        },
        {
          enemyId: 'jackal',
          pathId: 'south-road',
          count: 18,
          intervalSeconds: 0.45,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'sand-raider',
          pathId: 'north-road',
          count: 6,
          intervalSeconds: 1.5,
          delaySeconds: 0,
        },
        {
          enemyId: 'burrower',
          pathId: 'south-road',
          count: 5,
          intervalSeconds: 1.75,
          delaySeconds: 0,
        },
        {
          enemyId: 'jackal',
          pathId: 'north-road',
          count: 6,
          intervalSeconds: 0.6,
          delaySeconds: 1,
        },
      ],
    },
  ],
};
