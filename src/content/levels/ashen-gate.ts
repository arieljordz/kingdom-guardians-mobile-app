import type { LevelDefinition } from '../schemas/level';

export const ashenGate: LevelDefinition = {
  schemaVersion: 1,
  id: 'ashen-gate',
  name: 'Ashen Gate',
  terrain: 'volcano',
  briefing: 'The last gate before the fortress. The waves come fast here, by road and by air.',
  strategy:
    'There is little time between groups. Mix every kind of tower, and keep some gold for upgrades late in the battle.',
  startingGold: 1250,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.2, y: 0.72 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.5 },
        { x: 0.15, y: 0.5 },
        { x: 0.15, y: 0.2 },
        { x: 0.45, y: 0.2 },
        { x: 0.45, y: 0.8 },
        { x: 0.75, y: 0.8 },
        { x: 0.75, y: 0.35 },
        { x: 1, y: 0.35 },
      ],
    },
    {
      id: 'sky-route',
      movementClass: 'air',
      waypoints: [
        { x: 0, y: 0.8 },
        { x: 0.6, y: 0.5 },
        { x: 1, y: 0.65 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.25, y: 0.36 } },
    { id: 'pad-2', position: { x: 0.35, y: 0.36 } },
    { id: 'pad-3', position: { x: 0.35, y: 0.6 } },
    { id: 'pad-4', position: { x: 0.55, y: 0.37 } },
    { id: 'pad-5', position: { x: 0.55, y: 0.62 } },
    { id: 'pad-6', position: { x: 0.65, y: 0.6 } },
    { id: 'pad-7', position: { x: 0.85, y: 0.52 } },
    { id: 'pad-8', position: { x: 0.65, y: 0.35 } },
    { id: 'pad-9', position: { x: 0.07, y: 0.33 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'jackal',
          pathId: 'main-road',
          count: 16,
          intervalSeconds: 0.5,
          delaySeconds: 0,
        },
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 8,
          intervalSeconds: 0.6,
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
          count: 12,
          intervalSeconds: 0.75,
          delaySeconds: 0,
        },
        {
          enemyId: 'sand-raider',
          pathId: 'main-road',
          count: 14,
          intervalSeconds: 0.75,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'ice-golem',
          pathId: 'main-road',
          count: 4,
          intervalSeconds: 2.85,
          delaySeconds: 0,
        },
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 12,
          intervalSeconds: 0.5,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-route',
          count: 7,
          intervalSeconds: 1.15,
          delaySeconds: 0,
        },
        {
          enemyId: 'magma-brute',
          pathId: 'main-road',
          count: 3,
          intervalSeconds: 3.6,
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
          pathId: 'main-road',
          count: 15,
          intervalSeconds: 0.8,
          delaySeconds: 0,
        },
        { enemyId: 'troll', pathId: 'main-road', count: 8, intervalSeconds: 1.85, delaySeconds: 0 },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 12,
          intervalSeconds: 0.6,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-6',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'magma-brute',
          pathId: 'main-road',
          count: 7,
          intervalSeconds: 2.35,
          delaySeconds: 0,
        },
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-route',
          count: 12,
          intervalSeconds: 0.85,
          delaySeconds: 0,
        },
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 26,
          intervalSeconds: 0.3,
          delaySeconds: 0,
        },
      ],
    },
  ],
};
