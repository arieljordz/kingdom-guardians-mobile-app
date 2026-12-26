import type { LevelDefinition } from '../schemas/level';

export const forestRoad: LevelDefinition = {
  schemaVersion: 1,
  id: 'forest-road',
  name: 'Forest Road',
  terrain: 'forest',
  briefing: 'Goblin scouts are testing our borders. Build towers beside the road and stop them.',
  strategy:
    'Build near the bends, where goblins stay in range longer. Two Archers and an upgrade go a long way.',
  hasTutorial: true,
  startingGold: 300,
  startingLives: 20,
  sellRefundFraction: 0.6,
  starThresholds: { twoStars: 0.5, threeStars: 0.9 },
  hero: { heroId: 'sir-aldric', startPosition: { x: 0.5, y: 0.87 }, canMove: true },
  paths: [
    {
      id: 'main-road',
      movementClass: 'ground',
      waypoints: [
        { x: 0, y: 0.25 },
        { x: 0.3, y: 0.25 },
        { x: 0.3, y: 0.7 },
        { x: 0.62, y: 0.7 },
        { x: 0.62, y: 0.3 },
        { x: 1, y: 0.3 },
      ],
    },
  ],
  buildPads: [
    { id: 'pad-1', position: { x: 0.15, y: 0.4 } },
    { id: 'pad-2', position: { x: 0.4, y: 0.25 } },
    { id: 'pad-3', position: { x: 0.2, y: 0.62 } },
    { id: 'pad-4', position: { x: 0.46, y: 0.55 } },
    { id: 'pad-5', position: { x: 0.72, y: 0.5 } },
    { id: 'pad-6', position: { x: 0.8, y: 0.16 } },
  ],
  waves: [
    {
      id: 'wave-1',
      countdownSeconds: 0,
      groups: [
        { enemyId: 'goblin', pathId: 'main-road', count: 6, intervalSeconds: 1.5, delaySeconds: 0 },
      ],
    },
    {
      id: 'wave-2',
      countdownSeconds: 15,
      groups: [
        { enemyId: 'goblin', pathId: 'main-road', count: 8, intervalSeconds: 1.2, delaySeconds: 0 },
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 3,
          intervalSeconds: 1.5,
          delaySeconds: 3,
        },
      ],
    },
    {
      id: 'wave-3',
      countdownSeconds: 15,
      groups: [
        {
          enemyId: 'skeleton',
          pathId: 'main-road',
          count: 8,
          intervalSeconds: 1.2,
          delaySeconds: 0,
        },
        {
          enemyId: 'goblin',
          pathId: 'main-road',
          count: 10,
          intervalSeconds: 0.8,
          delaySeconds: 2,
        },
      ],
    },
  ],
};
