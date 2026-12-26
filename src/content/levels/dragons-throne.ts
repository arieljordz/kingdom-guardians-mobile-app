import type { LevelDefinition } from '../schemas/level';

export const dragonsThrone: LevelDefinition = {
  schemaVersion: 1,
  id: 'dragons-throne',
  name: "Dragon's Throne",
  terrain: 'volcano',
  briefing:
    'The dragon Vharos waits on a throne of ash. Bring it down, and the kingdom is safe at last.',
  strategy:
    'Fire Breath silences every tower around the dragon. Spread your Mages out, and use Shield Wall during its warning.',
  startingGold: 1300,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.5, y: 0.94 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.24 },
        { x: 0.82, y: 0.24 },
        { x: 0.82, y: 0.52 },
        { x: 0.18, y: 0.52 },
        { x: 0.18, y: 0.82 },
        { x: 1, y: 0.82 },
      ],
    },
    {
      id: 'sky-route',
      movementClass: 'air',
      waypoints: [
        { x: 0, y: 0.67 },
        { x: 0.5, y: 0.52 },
        { x: 1, y: 0.38 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.3, y: 0.38 } },
    { id: 'pad-2', position: { x: 0.47, y: 0.38 } },
    { id: 'pad-3', position: { x: 0.64, y: 0.38 } },
    { id: 'pad-4', position: { x: 0.92, y: 0.38 } },
    { id: 'pad-5', position: { x: 0.08, y: 0.67 } },
    { id: 'pad-6', position: { x: 0.34, y: 0.67 } },
    { id: 'pad-7', position: { x: 0.51, y: 0.67 } },
    { id: 'pad-8', position: { x: 0.68, y: 0.67 } },
    { id: 'pad-9', position: { x: 0.86, y: 0.67 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 27,
          intervalSeconds: 0.45,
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
          pathId: 'main-road',
          count: 23,
          intervalSeconds: 0.6,
          delaySeconds: 0,
        },
        {
          enemyId: 'flying-monster',
          pathId: 'sky-route',
          count: 15,
          intervalSeconds: 0.7,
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
          pathId: 'main-road',
          count: 9,
          intervalSeconds: 2.1,
          delaySeconds: 0,
        },
        {
          enemyId: 'jackal',
          pathId: 'main-road',
          count: 31,
          intervalSeconds: 0.3,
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
          count: 11,
          intervalSeconds: 1.95,
          delaySeconds: 0,
        },
        {
          enemyId: 'burrower',
          pathId: 'main-road',
          count: 21,
          intervalSeconds: 0.75,
          delaySeconds: 0,
        },
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-route',
          count: 12,
          intervalSeconds: 0.8,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'dragon', pathId: 'main-road', count: 1, intervalSeconds: 0.8, delaySeconds: 0 },
        {
          enemyId: 'fire-imp',
          pathId: 'main-road',
          count: 19,
          intervalSeconds: 1.1,
          delaySeconds: 6,
        },
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-route',
          count: 12,
          intervalSeconds: 1.6,
          delaySeconds: 4,
        },
      ],
    },
  ],
};
