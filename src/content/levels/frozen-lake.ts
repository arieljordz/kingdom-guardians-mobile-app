import type { LevelDefinition } from '../schemas/level';

export const frozenLake: LevelDefinition = {
  schemaVersion: 1,
  id: 'frozen-lake',
  name: 'Frozen Lake',
  terrain: 'snow',
  briefing:
    'Two roads cross the frozen lake, and the wind howls over both. The ice will not wait for you.',
  strategy:
    'The two gales strike at different times. Keep towers in both circles, and Rally the side that matters most.',
  startingGold: 1100,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.48, y: 0.88 }, canMove: true },
  paths: [
    {
      id: 'north-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.22 },
        { x: 0.65, y: 0.22 },
        { x: 0.65, y: 0.5 },
        { x: 0.85, y: 0.5 },
        { x: 0.85, y: 0.25 },
        { x: 1, y: 0.25 },
      ],
    },
    {
      id: 'south-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.8 },
        { x: 0.3, y: 0.8 },
        { x: 0.3, y: 0.5 },
        { x: 0.65, y: 0.5 },
        { x: 0.85, y: 0.5 },
        { x: 0.85, y: 0.25 },
        { x: 1, y: 0.25 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.2, y: 0.38 } },
    { id: 'pad-2', position: { x: 0.4, y: 0.36 } },
    { id: 'pad-3', position: { x: 0.55, y: 0.36 } },
    { id: 'pad-4', position: { x: 0.2, y: 0.64 } },
    { id: 'pad-5', position: { x: 0.42, y: 0.65 } },
    { id: 'pad-6', position: { x: 0.57, y: 0.65 } },
    { id: 'pad-7', position: { x: 0.75, y: 0.35 } },
    { id: 'pad-8', position: { x: 0.75, y: 0.66 } },
    { id: 'pad-9', position: { x: 0.93, y: 0.42 } },
  ],
  hazards: [
    {
      id: 'west-gale',
      name: 'Lake Gale',
      position: { x: 0.48, y: 0.5 },
      radius: 230,
      cooldownSeconds: 15,
      warningSeconds: 4,
      freezeSeconds: 4,
    },
    {
      id: 'east-gale',
      name: 'Shore Gale',
      position: { x: 0.8, y: 0.5 },
      radius: 215,
      cooldownSeconds: 21,
      warningSeconds: 4,
      freezeSeconds: 4,
    },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'jackal',
          pathId: 'north-road',
          count: 10,
          intervalSeconds: 0.65,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'south-road',
          count: 12,
          intervalSeconds: 0.65,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'orc', pathId: 'north-road', count: 12, intervalSeconds: 1.05, delaySeconds: 0 },
        { enemyId: 'orc', pathId: 'south-road', count: 12, intervalSeconds: 1.05, delaySeconds: 0 },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'ice-golem',
          pathId: 'south-road',
          count: 3,
          intervalSeconds: 3.4,
          delaySeconds: 0,
        },
        {
          enemyId: 'skeleton',
          pathId: 'north-road',
          count: 14,
          intervalSeconds: 0.55,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'troll', pathId: 'north-road', count: 4, intervalSeconds: 3, delaySeconds: 0 },
        {
          enemyId: 'burrower',
          pathId: 'south-road',
          count: 7,
          intervalSeconds: 1.5,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'ice-golem',
          pathId: 'north-road',
          count: 2,
          intervalSeconds: 3.85,
          delaySeconds: 0,
        },
        {
          enemyId: 'ice-golem',
          pathId: 'south-road',
          count: 2,
          intervalSeconds: 3.85,
          delaySeconds: 0,
        },
        {
          enemyId: 'jackal',
          pathId: 'south-road',
          count: 10,
          intervalSeconds: 0.5,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-6',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'troll',
          pathId: 'south-road',
          count: 9,
          intervalSeconds: 1.75,
          delaySeconds: 0,
        },
        {
          enemyId: 'ice-golem',
          pathId: 'north-road',
          count: 9,
          intervalSeconds: 2,
          delaySeconds: 0,
        },
        { enemyId: 'orc', pathId: 'south-road', count: 16, intervalSeconds: 0.8, delaySeconds: 0 },
      ],
    },
  ],
};
