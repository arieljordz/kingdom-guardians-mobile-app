import type { LevelDefinition } from '../schemas/level';

export const emberMines: LevelDefinition = {
  schemaVersion: 1,
  id: 'ember-mines',
  name: 'Ember Mines',
  terrain: 'volcano',
  briefing:
    'Magma brutes break out of the mines. Their stone skin shrugs off arrows and explosions alike.',
  strategy:
    'Only magic melts a brute quickly. Slow it with Frost and let upgraded Mages do the rest.',
  startingGold: 1100,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.55, y: 0.3 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0.2, y: 0 },
        { x: 0.2, y: 0.45 },
        { x: 0.45, y: 0.45 },
        { x: 0.45, y: 0.78 },
        { x: 0.75, y: 0.78 },
        { x: 0.75, y: 0.3 },
        { x: 1, y: 0.3 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.1, y: 0.25 } },
    { id: 'pad-2', position: { x: 0.3, y: 0.28 } },
    { id: 'pad-3', position: { x: 0.42, y: 0.28 } },
    { id: 'pad-4', position: { x: 0.3, y: 0.62 } },
    { id: 'pad-5', position: { x: 0.35, y: 0.79 } },
    { id: 'pad-6', position: { x: 0.55, y: 0.6 } },
    { id: 'pad-7', position: { x: 0.65, y: 0.55 } },
    { id: 'pad-8', position: { x: 0.62, y: 0.93 } },
    { id: 'pad-9', position: { x: 0.85, y: 0.47 } },
    { id: 'pad-10', position: { x: 0.85, y: 0.13 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 9,
          intervalSeconds: 0.85,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'magma-brute',
          pathId: 'main-road',
          count: 1,
          intervalSeconds: 5.8,
          delaySeconds: 0,
        },
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 13,
          intervalSeconds: 0.6,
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
          pathId: 'main-road',
          count: 5,
          intervalSeconds: 1.9,
          delaySeconds: 0,
        },
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 8,
          intervalSeconds: 0.7,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'magma-brute',
          pathId: 'main-road',
          count: 2,
          intervalSeconds: 4.5,
          delaySeconds: 0,
        },
        { enemyId: 'orc', pathId: 'main-road', count: 10, intervalSeconds: 1.1, delaySeconds: 0 },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'magma-brute',
          pathId: 'main-road',
          count: 3,
          intervalSeconds: 4,
          delaySeconds: 0,
        },
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 13,
          intervalSeconds: 0.55,
          delaySeconds: 0,
        },
      ],
    },
  ],
};
