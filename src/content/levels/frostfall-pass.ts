import type { LevelDefinition } from '../schemas/level';

export const frostfallPass: LevelDefinition = {
  schemaVersion: 1,
  id: 'frostfall-pass',
  name: 'Frostfall Pass',
  terrain: 'snow',
  briefing:
    'Ice golems march down from the peaks. The cold does not slow them, and arrows chip at them in vain.',
  strategy:
    'Frost cannot slow a golem. Cannon blasts crack its ice, so place Cannons where the road bends.',
  startingGold: 600,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.5, y: 0.9 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.78 },
        { x: 0.35, y: 0.78 },
        { x: 0.35, y: 0.3 },
        { x: 0.65, y: 0.3 },
        { x: 0.65, y: 0.65 },
        { x: 1, y: 0.65 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.12, y: 0.62 } },
    { id: 'pad-2', position: { x: 0.25, y: 0.6 } },
    { id: 'pad-3', position: { x: 0.45, y: 0.47 } },
    { id: 'pad-4', position: { x: 0.55, y: 0.47 } },
    { id: 'pad-5', position: { x: 0.25, y: 0.35 } },
    { id: 'pad-6', position: { x: 0.5, y: 0.13 } },
    { id: 'pad-7', position: { x: 0.75, y: 0.48 } },
    { id: 'pad-8', position: { x: 0.87, y: 0.48 } },
    { id: 'pad-9', position: { x: 0.75, y: 0.82 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 25,
          intervalSeconds: 0.55,
          delaySeconds: 0,
        },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'ice-golem',
          pathId: 'main-road',
          count: 2,
          intervalSeconds: 4.95,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 14,
          intervalSeconds: 0.6,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'orc', pathId: 'main-road', count: 12, intervalSeconds: 1.15, delaySeconds: 0 },
        {
          enemyId: 'ice-golem',
          pathId: 'main-road',
          count: 2,
          intervalSeconds: 3.6,
          delaySeconds: 1,
        },
      ],
    },
    {
      id: 'wave-4',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'jackal',
          pathId: 'main-road',
          count: 28,
          intervalSeconds: 0.4,
          delaySeconds: 0,
        },
        {
          enemyId: 'ice-golem',
          pathId: 'main-road',
          count: 4,
          intervalSeconds: 3.35,
          delaySeconds: 1,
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
          count: 6,
          intervalSeconds: 2.65,
          delaySeconds: 0,
        },
        { enemyId: 'orc', pathId: 'main-road', count: 13, intervalSeconds: 0.95, delaySeconds: 1 },
      ],
    },
  ],
};
