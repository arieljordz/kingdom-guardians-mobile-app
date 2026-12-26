import type { LevelDefinition } from '../schemas/level';

export const wyvernRidge: LevelDefinition = {
  schemaVersion: 1,
  id: 'wyvern-ridge',
  name: 'Wyvern Ridge',
  terrain: 'snow',
  briefing: 'Frost wyverns circle the ridge on two routes. Their scales turn magic aside.',
  strategy: 'Archers bring wyverns down best. Upgrade them where both flying paths cross the road.',
  startingGold: 850,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.1, y: 0.8 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.4 },
        { x: 0.2, y: 0.4 },
        { x: 0.2, y: 0.75 },
        { x: 0.5, y: 0.75 },
        { x: 0.5, y: 0.35 },
        { x: 0.8, y: 0.35 },
        { x: 0.8, y: 0.7 },
        { x: 1, y: 0.7 },
      ],
    },
    {
      id: 'sky-north',
      movementClass: 'air',
      waypoints: [
        { x: 0, y: 0.2 },
        { x: 0.5, y: 0.45 },
        { x: 1, y: 0.55 },
      ],
    },
    {
      id: 'sky-south',
      movementClass: 'air',
      waypoints: [
        { x: 0, y: 0.65 },
        { x: 0.5, y: 0.5 },
        { x: 1, y: 0.25 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.1, y: 0.57 } },
    { id: 'pad-2', position: { x: 0.3, y: 0.57 } },
    { id: 'pad-3', position: { x: 0.4, y: 0.57 } },
    { id: 'pad-4', position: { x: 0.6, y: 0.52 } },
    { id: 'pad-5', position: { x: 0.7, y: 0.52 } },
    { id: 'pad-6', position: { x: 0.35, y: 0.9 } },
    { id: 'pad-7', position: { x: 0.6, y: 0.7 } },
    { id: 'pad-8', position: { x: 0.65, y: 0.18 } },
    { id: 'pad-9', position: { x: 0.9, y: 0.53 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 28,
          intervalSeconds: 0.5,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-north',
          count: 6,
          intervalSeconds: 1.6,
          delaySeconds: 0,
        },
        { enemyId: 'orc', pathId: 'main-road', count: 10, intervalSeconds: 1.25, delaySeconds: 0 },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'ice-golem',
          pathId: 'main-road',
          count: 3,
          intervalSeconds: 3.5,
          delaySeconds: 0,
        },
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-south',
          count: 5,
          intervalSeconds: 1.75,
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
          pathId: 'sky-north',
          count: 6,
          intervalSeconds: 1.35,
          delaySeconds: 0,
        },
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-south',
          count: 6,
          intervalSeconds: 1.35,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 17,
          intervalSeconds: 0.5,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'troll', pathId: 'main-road', count: 5, intervalSeconds: 2.85, delaySeconds: 0 },
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-north',
          count: 6,
          intervalSeconds: 1.45,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-6',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'ice-golem',
          pathId: 'main-road',
          count: 6,
          intervalSeconds: 2.55,
          delaySeconds: 0,
        },
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-south',
          count: 8,
          intervalSeconds: 1.05,
          delaySeconds: 0,
        },
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-north',
          count: 6,
          intervalSeconds: 1.15,
          delaySeconds: 0,
        },
      ],
    },
  ],
};
