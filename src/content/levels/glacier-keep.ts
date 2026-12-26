import type { LevelDefinition } from '../schemas/level';

export const glacierKeep: LevelDefinition = {
  schemaVersion: 1,
  id: 'glacier-keep',
  name: 'Glacier Keep',
  terrain: 'snow',
  briefing:
    'The old power under the ice sends everything it has against the keep. Break it, and the mountains are free.',
  strategy:
    'The gale covers the middle of the map. Build strong towers at both ends of the road and Rally the center.',
  startingGold: 950,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.5, y: 0.92 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.2 },
        { x: 0.8, y: 0.2 },
        { x: 0.8, y: 0.5 },
        { x: 0.2, y: 0.5 },
        { x: 0.2, y: 0.82 },
        { x: 1, y: 0.82 },
      ],
    },
    {
      id: 'sky-route',
      movementClass: 'air',
      waypoints: [
        { x: 0, y: 0.65 },
        { x: 0.5, y: 0.5 },
        { x: 1, y: 0.35 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.25, y: 0.35 } },
    { id: 'pad-2', position: { x: 0.42, y: 0.35 } },
    { id: 'pad-3', position: { x: 0.6, y: 0.35 } },
    { id: 'pad-4', position: { x: 0.9, y: 0.35 } },
    { id: 'pad-5', position: { x: 0.1, y: 0.66 } },
    { id: 'pad-6', position: { x: 0.35, y: 0.66 } },
    { id: 'pad-7', position: { x: 0.52, y: 0.66 } },
    { id: 'pad-8', position: { x: 0.7, y: 0.66 } },
    { id: 'pad-9', position: { x: 0.87, y: 0.66 } },
  ],
  hazards: [
    {
      id: 'glacier-breath',
      name: 'Glacier Breath',
      position: { x: 0.5, y: 0.5 },
      radius: 280,
      cooldownSeconds: 14,
      warningSeconds: 4,
      freezeSeconds: 5,
    },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 37,
          intervalSeconds: 0.35,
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
          pathId: 'sky-route',
          count: 3,
          intervalSeconds: 2,
          delaySeconds: 0,
        },
        { enemyId: 'orc', pathId: 'main-road', count: 5, intervalSeconds: 1.7, delaySeconds: 0 },
      ],
    },
    {
      id: 'wave-3',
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
          enemyId: 'jackal',
          pathId: 'main-road',
          count: 19,
          intervalSeconds: 0.4,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'troll', pathId: 'main-road', count: 4, intervalSeconds: 2.95, delaySeconds: 0 },
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-route',
          count: 4,
          intervalSeconds: 1.6,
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
          pathId: 'main-road',
          count: 12,
          intervalSeconds: 1.75,
          delaySeconds: 0,
        },
        { enemyId: 'orc', pathId: 'main-road', count: 22, intervalSeconds: 0.7, delaySeconds: 0 },
      ],
    },
    {
      id: 'wave-6',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'ice-golem',
          pathId: 'main-road',
          count: 9,
          intervalSeconds: 2.1,
          delaySeconds: 0,
        },
        {
          enemyId: 'frost-wyvern',
          pathId: 'sky-route',
          count: 11,
          intervalSeconds: 1.05,
          delaySeconds: 0,
        },
        { enemyId: 'troll', pathId: 'main-road', count: 7, intervalSeconds: 1.9, delaySeconds: 0 },
      ],
    },
  ],
};
