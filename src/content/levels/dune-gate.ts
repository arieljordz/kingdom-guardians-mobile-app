import type { LevelDefinition } from '../schemas/level';

export const duneGate: LevelDefinition = {
  schemaVersion: 1,
  id: 'dune-gate',
  name: 'Dune Gate',
  terrain: 'desert',
  briefing:
    'Jackals race ahead of the raiders and slip past slow defenses. Hold the first gate of the desert.',
  strategy:
    'Jackals are quick, so build where the road turns twice. Mages handle the armored raiders behind them.',
  startingGold: 520,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.45, y: 0.88 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.55 },
        { x: 0.28, y: 0.55 },
        { x: 0.28, y: 0.25 },
        { x: 0.62, y: 0.25 },
        { x: 0.62, y: 0.7 },
        { x: 1, y: 0.7 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.16, y: 0.4 } },
    { id: 'pad-2', position: { x: 0.36, y: 0.42 } },
    { id: 'pad-3', position: { x: 0.46, y: 0.4 } },
    { id: 'pad-4', position: { x: 0.54, y: 0.55 } },
    { id: 'pad-5', position: { x: 0.72, y: 0.52 } },
    { id: 'pad-6', position: { x: 0.84, y: 0.55 } },
    { id: 'pad-7', position: { x: 0.16, y: 0.7 } },
    { id: 'pad-8', position: { x: 0.74, y: 0.85 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        { enemyId: 'jackal', pathId: 'main-road', count: 9, intervalSeconds: 1.1, delaySeconds: 0 },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'sand-raider',
          pathId: 'main-road',
          count: 3,
          intervalSeconds: 2.7,
          delaySeconds: 0,
        },
        { enemyId: 'jackal', pathId: 'main-road', count: 3, intervalSeconds: 1.2, delaySeconds: 2 },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 10,
          intervalSeconds: 0.85,
          delaySeconds: 0,
        },
        {
          enemyId: 'sand-raider',
          pathId: 'main-road',
          count: 3,
          intervalSeconds: 2.15,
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
          count: 11,
          intervalSeconds: 0.7,
          delaySeconds: 0,
        },
        {
          enemyId: 'sand-raider',
          pathId: 'main-road',
          count: 4,
          intervalSeconds: 1.9,
          delaySeconds: 2,
        },
      ],
    },
    {
      id: 'wave-5',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'sand-raider',
          pathId: 'main-road',
          count: 5,
          intervalSeconds: 1.95,
          delaySeconds: 0,
        },
        { enemyId: 'jackal', pathId: 'main-road', count: 7, intervalSeconds: 0.7, delaySeconds: 1 },
      ],
    },
  ],
};
