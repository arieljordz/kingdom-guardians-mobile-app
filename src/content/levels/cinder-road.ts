import type { LevelDefinition } from '../schemas/level';

export const cinderRoad: LevelDefinition = {
  schemaVersion: 1,
  id: 'cinder-road',
  name: 'Cinder Road',
  terrain: 'volcano',
  briefing:
    'Fire imps pour out of the cracks. They are born in flames, so Cannon blasts hardly touch them.',
  strategy:
    'Leave the Cannons at home. Archers and Mages stop imps, and Frost keeps the swarm together.',
  startingGold: 900,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.6, y: 0.88 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.3 },
        { x: 0.25, y: 0.3 },
        { x: 0.25, y: 0.7 },
        { x: 0.5, y: 0.7 },
        { x: 0.5, y: 0.3 },
        { x: 0.75, y: 0.3 },
        { x: 0.75, y: 0.7 },
        { x: 1, y: 0.7 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.15, y: 0.47 } },
    { id: 'pad-2', position: { x: 0.35, y: 0.52 } },
    { id: 'pad-3', position: { x: 0.4, y: 0.35 } },
    { id: 'pad-4', position: { x: 0.6, y: 0.47 } },
    { id: 'pad-5', position: { x: 0.6, y: 0.65 } },
    { id: 'pad-6', position: { x: 0.85, y: 0.53 } },
    { id: 'pad-7', position: { x: 0.15, y: 0.13 } },
    { id: 'pad-8', position: { x: 0.38, y: 0.87 } },
    { id: 'pad-9', position: { x: 0.62, y: 0.13 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 12,
          intervalSeconds: 0.9,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 11,
          intervalSeconds: 0.7,
          delaySeconds: 0,
        },
        { enemyId: 'orc', pathId: 'main-road', count: 6, intervalSeconds: 1.55, delaySeconds: 1 },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'troll', pathId: 'main-road', count: 3, intervalSeconds: 3.2, delaySeconds: 0 },
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 9,
          intervalSeconds: 0.65,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'sand-raider',
          pathId: 'main-road',
          count: 6,
          intervalSeconds: 1.3,
          delaySeconds: 0,
        },
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 7,
          intervalSeconds: 0.75,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 19,
          intervalSeconds: 0.45,
          delaySeconds: 0,
        },
        { enemyId: 'troll', pathId: 'main-road', count: 5, intervalSeconds: 2.5, delaySeconds: 0 },
      ],
    },
  ],
};
