import type { LevelDefinition } from '../schemas/level';

export const oasisBend: LevelDefinition = {
  schemaVersion: 1,
  id: 'oasis-bend',
  name: 'Oasis Bend',
  terrain: 'desert',
  briefing:
    'Something moves below the sand. Burrowers dig under your shots and come up further along the road.',
  strategy:
    'Nothing can hit a burrower underground. Spread towers along the whole road, so one is always near when it comes up.',
  startingGold: 500,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.12, y: 0.88 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.2 },
        { x: 0.75, y: 0.2 },
        { x: 0.75, y: 0.5 },
        { x: 0.25, y: 0.5 },
        { x: 0.25, y: 0.82 },
        { x: 1, y: 0.82 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.35, y: 0.35 } },
    { id: 'pad-2', position: { x: 0.5, y: 0.35 } },
    { id: 'pad-3', position: { x: 0.64, y: 0.35 } },
    { id: 'pad-4', position: { x: 0.85, y: 0.38 } },
    { id: 'pad-5', position: { x: 0.38, y: 0.66 } },
    { id: 'pad-6', position: { x: 0.54, y: 0.66 } },
    { id: 'pad-7', position: { x: 0.7, y: 0.66 } },
    { id: 'pad-8', position: { x: 0.15, y: 0.62 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 19,
          intervalSeconds: 0.7,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'burrower',
          pathId: 'main-road',
          count: 4,
          intervalSeconds: 2.4,
          delaySeconds: 0,
        },
        {
          enemyId: 'jackal',
          pathId: 'main-road',
          count: 9,
          intervalSeconds: 0.75,
          delaySeconds: 2,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'sand-raider',
          pathId: 'main-road',
          count: 11,
          intervalSeconds: 1.3,
          delaySeconds: 0,
        },
        {
          enemyId: 'burrower',
          pathId: 'main-road',
          count: 6,
          intervalSeconds: 1.6,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'jackal',
          pathId: 'main-road',
          count: 28,
          intervalSeconds: 0.4,
          delaySeconds: 0,
        },
        {
          enemyId: 'burrower',
          pathId: 'main-road',
          count: 8,
          intervalSeconds: 1.45,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'burrower',
          pathId: 'main-road',
          count: 14,
          intervalSeconds: 1.2,
          delaySeconds: 0,
        },
        {
          enemyId: 'sand-raider',
          pathId: 'main-road',
          count: 12,
          intervalSeconds: 1.05,
          delaySeconds: 1,
        },
      ],
    },
  ],
};
