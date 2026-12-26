import type { LevelDefinition } from '../schemas/level';

export const lavaFork: LevelDefinition = {
  schemaVersion: 1,
  id: 'lava-fork',
  name: 'Lava Fork',
  terrain: 'volcano',
  briefing:
    'The lava splits the land, and the enemy uses both sides. Two roads lead in and two gates must hold.',
  strategy:
    'Every enemy crosses the middle. Build your strongest towers there, and guard each gate with what is left.',
  startingGold: 1400,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.1, y: 0.5 }, canMove: true },
  paths: [
    {
      id: 'north-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.2 },
        { x: 0.45, y: 0.2 },
        { x: 0.45, y: 0.5 },
        { x: 0.75, y: 0.5 },
        { x: 0.75, y: 0.2 },
        { x: 1, y: 0.2 },
      ],
    },
    {
      id: 'south-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.8 },
        { x: 0.45, y: 0.8 },
        { x: 0.45, y: 0.5 },
        { x: 0.75, y: 0.5 },
        { x: 0.75, y: 0.8 },
        { x: 1, y: 0.8 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.2, y: 0.35 } },
    { id: 'pad-2', position: { x: 0.35, y: 0.35 } },
    { id: 'pad-3', position: { x: 0.55, y: 0.35 } },
    { id: 'pad-4', position: { x: 0.65, y: 0.35 } },
    { id: 'pad-5', position: { x: 0.2, y: 0.65 } },
    { id: 'pad-6', position: { x: 0.35, y: 0.65 } },
    { id: 'pad-7', position: { x: 0.55, y: 0.65 } },
    { id: 'pad-8', position: { x: 0.65, y: 0.65 } },
    { id: 'pad-9', position: { x: 0.85, y: 0.35 } },
    { id: 'pad-10', position: { x: 0.85, y: 0.65 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'fire-imp',
          pathId: 'north-road',
          count: 6,
          intervalSeconds: 0.85,
          delaySeconds: 0,
        },
        {
          enemyId: 'fire-imp',
          pathId: 'south-road',
          count: 6,
          intervalSeconds: 0.85,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'orc', pathId: 'north-road', count: 6, intervalSeconds: 1.45, delaySeconds: 0 },
        {
          enemyId: 'sand-raider',
          pathId: 'south-road',
          count: 7,
          intervalSeconds: 1.2,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'magma-brute',
          pathId: 'north-road',
          count: 2,
          intervalSeconds: 3.85,
          delaySeconds: 0,
        },
        {
          enemyId: 'magma-brute',
          pathId: 'south-road',
          count: 2,
          intervalSeconds: 3.85,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'burrower',
          pathId: 'north-road',
          count: 6,
          intervalSeconds: 1.35,
          delaySeconds: 0,
        },
        { enemyId: 'troll', pathId: 'south-road', count: 5, intervalSeconds: 2.5, delaySeconds: 0 },
        {
          enemyId: 'fire-imp',
          pathId: 'north-road',
          count: 10,
          intervalSeconds: 0.5,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'magma-brute',
          pathId: 'south-road',
          count: 3,
          intervalSeconds: 3.35,
          delaySeconds: 0,
        },
        {
          enemyId: 'fire-imp',
          pathId: 'north-road',
          count: 15,
          intervalSeconds: 0.5,
          delaySeconds: 0,
        },
        { enemyId: 'orc', pathId: 'north-road', count: 7, intervalSeconds: 1.1, delaySeconds: 0 },
      ],
    },
    {
      id: 'wave-6',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'magma-brute',
          pathId: 'north-road',
          count: 3,
          intervalSeconds: 3.2,
          delaySeconds: 0,
        },
        {
          enemyId: 'magma-brute',
          pathId: 'south-road',
          count: 3,
          intervalSeconds: 3.2,
          delaySeconds: 0,
        },
        {
          enemyId: 'sand-raider',
          pathId: 'south-road',
          count: 9,
          intervalSeconds: 0.8,
          delaySeconds: 0,
        },
      ],
    },
  ],
};
