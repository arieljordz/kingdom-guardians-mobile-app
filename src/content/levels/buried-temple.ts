import type { LevelDefinition } from '../schemas/level';

export const buriedTemple: LevelDefinition = {
  schemaVersion: 1,
  id: 'buried-temple',
  name: 'Buried Temple',
  terrain: 'desert',
  briefing:
    'Winged beasts nest in the temple ruins while burrowers dig beneath it. Watch the sky and the sand.',
  strategy:
    'Archers and Mages near the middle cover the flying path and the road. Keep a Cannon for the raiders.',
  startingGold: 760,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.1, y: 0.85 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0.18, y: 0 },
        { x: 0.18, y: 0.55 },
        { x: 0.48, y: 0.55 },
        { x: 0.48, y: 0.22 },
        { x: 0.8, y: 0.22 },
        { x: 0.8, y: 0.75 },
        { x: 1, y: 0.75 },
      ],
    },
    {
      id: 'sky-route',
      movementClass: 'air',
      waypoints: [
        { x: 0, y: 0.75 },
        { x: 0.5, y: 0.4 },
        { x: 1, y: 0.35 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.28, y: 0.38 } },
    { id: 'pad-2', position: { x: 0.38, y: 0.38 } },
    { id: 'pad-3', position: { x: 0.34, y: 0.72 } },
    { id: 'pad-4', position: { x: 0.58, y: 0.38 } },
    { id: 'pad-5', position: { x: 0.7, y: 0.38 } },
    { id: 'pad-6', position: { x: 0.58, y: 0.58 } },
    { id: 'pad-7', position: { x: 0.7, y: 0.6 } },
    { id: 'pad-8', position: { x: 0.9, y: 0.58 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'jackal',
          pathId: 'main-road',
          count: 11,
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
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 8,
          intervalSeconds: 1.2,
          delaySeconds: 0,
        },
        {
          enemyId: 'sand-raider',
          pathId: 'main-road',
          count: 7,
          intervalSeconds: 1.5,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'burrower', pathId: 'main-road', count: 5, intervalSeconds: 2, delaySeconds: 0 },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 4,
          intervalSeconds: 1.5,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'troll', pathId: 'main-road', count: 4, intervalSeconds: 3.55, delaySeconds: 0 },
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 15,
          intervalSeconds: 0.5,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 16,
          intervalSeconds: 0.7,
          delaySeconds: 0,
        },
        {
          enemyId: 'sand-raider',
          pathId: 'main-road',
          count: 16,
          intervalSeconds: 0.95,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-6',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'burrower',
          pathId: 'main-road',
          count: 8,
          intervalSeconds: 1.3,
          delaySeconds: 0,
        },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 7,
          intervalSeconds: 1.1,
          delaySeconds: 0,
        },
        { enemyId: 'troll', pathId: 'main-road', count: 2, intervalSeconds: 3.3, delaySeconds: 1 },
      ],
    },
  ],
};
