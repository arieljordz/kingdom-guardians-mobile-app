import type { LevelDefinition } from '../schemas/level';

export const sunkenPalace: LevelDefinition = {
  schemaVersion: 1,
  id: 'sunken-palace',
  name: 'Sunken Palace',
  terrain: 'desert',
  briefing:
    'The raider army makes its last stand at the drowned palace. Every desert threat comes at once.',
  strategy:
    'The two roads join in the middle. Upgrade the towers there, and keep Shield Wall for burrowers above the sand.',
  startingGold: 1050,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.9, y: 0.72 }, canMove: true },
  paths: [
    {
      id: 'west-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.5 },
        { x: 0.2, y: 0.5 },
        { x: 0.2, y: 0.2 },
        { x: 0.55, y: 0.2 },
        { x: 0.55, y: 0.55 },
        { x: 0.8, y: 0.55 },
        { x: 0.8, y: 0.25 },
        { x: 1, y: 0.25 },
      ],
    },
    {
      id: 'south-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.82 },
        { x: 0.55, y: 0.82 },
        { x: 0.55, y: 0.55 },
        { x: 0.8, y: 0.55 },
        { x: 0.8, y: 0.25 },
        { x: 1, y: 0.25 },
      ],
    },
    {
      id: 'sky-route',
      movementClass: 'air',
      waypoints: [
        { x: 0, y: 0.35 },
        { x: 0.5, y: 0.45 },
        { x: 1, y: 0.6 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.1, y: 0.35 } },
    { id: 'pad-2', position: { x: 0.3, y: 0.35 } },
    { id: 'pad-3', position: { x: 0.45, y: 0.37 } },
    { id: 'pad-4', position: { x: 0.3, y: 0.67 } },
    { id: 'pad-5', position: { x: 0.45, y: 0.67 } },
    { id: 'pad-6', position: { x: 0.65, y: 0.4 } },
    { id: 'pad-7', position: { x: 0.67, y: 0.7 } },
    { id: 'pad-8', position: { x: 0.9, y: 0.42 } },
    { id: 'pad-9', position: { x: 0.14, y: 0.67 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        { enemyId: 'jackal', pathId: 'west-road', count: 5, intervalSeconds: 1.1, delaySeconds: 0 },
        {
          enemyId: 'jackal',
          pathId: 'south-road',
          count: 5,
          intervalSeconds: 1.1,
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
          pathId: 'west-road',
          count: 4,
          intervalSeconds: 1.85,
          delaySeconds: 0,
        },
        {
          enemyId: 'burrower',
          pathId: 'south-road',
          count: 3,
          intervalSeconds: 2.15,
          delaySeconds: 0,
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
          count: 16,
          intervalSeconds: 0.8,
          delaySeconds: 0,
        },
        {
          enemyId: 'skeleton',
          pathId: 'south-road',
          count: 28,
          intervalSeconds: 0.4,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'troll', pathId: 'west-road', count: 6, intervalSeconds: 2.45, delaySeconds: 0 },
        {
          enemyId: 'troll',
          pathId: 'south-road',
          count: 5,
          intervalSeconds: 2.45,
          delaySeconds: 0,
        },
        {
          enemyId: 'jackal',
          pathId: 'west-road',
          count: 18,
          intervalSeconds: 0.4,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'burrower',
          pathId: 'west-road',
          count: 9,
          intervalSeconds: 1.2,
          delaySeconds: 0,
        },
        {
          enemyId: 'sand-raider',
          pathId: 'south-road',
          count: 11,
          intervalSeconds: 1.05,
          delaySeconds: 0,
        },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 9,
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
          enemyId: 'sand-raider',
          pathId: 'west-road',
          count: 17,
          intervalSeconds: 0.8,
          delaySeconds: 0,
        },
        {
          enemyId: 'burrower',
          pathId: 'south-road',
          count: 12,
          intervalSeconds: 1,
          delaySeconds: 0,
        },
        {
          enemyId: 'troll',
          pathId: 'south-road',
          count: 5,
          intervalSeconds: 2.25,
          delaySeconds: 0,
        },
        {
          enemyId: 'jackal',
          pathId: 'west-road',
          count: 20,
          intervalSeconds: 0.35,
          delaySeconds: 0,
        },
      ],
    },
  ],
};
