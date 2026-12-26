import type { LevelDefinition } from '../schemas/level';

export const icefallBridge: LevelDefinition = {
  schemaVersion: 1,
  id: 'icefall-bridge',
  name: 'Icefall Bridge',
  terrain: 'snow',
  briefing:
    'A frozen gale blows over the bridge again and again. Towers inside the marked circle freeze and cannot fire.',
  strategy:
    'Build some towers outside the circle. Towers under Rally do not freeze, so use it when the warning shows.',
  startingGold: 700,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.5, y: 0.47 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.2 },
        { x: 0.3, y: 0.2 },
        { x: 0.3, y: 0.65 },
        { x: 0.55, y: 0.65 },
        { x: 0.55, y: 0.25 },
        { x: 0.82, y: 0.25 },
        { x: 0.82, y: 0.75 },
        { x: 1, y: 0.75 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.2, y: 0.37 } },
    { id: 'pad-2', position: { x: 0.4, y: 0.47 } },
    { id: 'pad-3', position: { x: 0.2, y: 0.6 } },
    { id: 'pad-4', position: { x: 0.42, y: 0.82 } },
    { id: 'pad-5', position: { x: 0.65, y: 0.42 } },
    { id: 'pad-6', position: { x: 0.72, y: 0.6 } },
    { id: 'pad-7', position: { x: 0.73, y: 0.79 } },
    { id: 'pad-8', position: { x: 0.92, y: 0.57 } },
  ],
  hazards: [
    {
      id: 'gale',
      name: 'Icy Gale',
      position: { x: 0.5, y: 0.47 },
      radius: 260,
      cooldownSeconds: 14,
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
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 12,
          intervalSeconds: 0.7,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'orc', pathId: 'main-road', count: 7, intervalSeconds: 1.65, delaySeconds: 0 },
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 10,
          intervalSeconds: 0.65,
          delaySeconds: 1,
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
          count: 2,
          intervalSeconds: 4.5,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 8,
          intervalSeconds: 0.65,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'troll', pathId: 'main-road', count: 5, intervalSeconds: 2.9, delaySeconds: 0 },
        { enemyId: 'orc', pathId: 'main-road', count: 8, intervalSeconds: 1.15, delaySeconds: 1 },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'ice-golem',
          pathId: 'main-road',
          count: 6,
          intervalSeconds: 2.9,
          delaySeconds: 0,
        },
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 18,
          intervalSeconds: 0.4,
          delaySeconds: 0,
        },
        { enemyId: 'orc', pathId: 'main-road', count: 6, intervalSeconds: 1.25, delaySeconds: 1 },
      ],
    },
  ],
};
