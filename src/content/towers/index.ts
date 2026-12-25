import type { TowerDefinition } from '../schemas/tower';

export const towers: TowerDefinition[] = [
  {
    schemaVersion: 1,
    id: 'archer',
    name: 'Archer',
    description: 'Fast shots at a single target. Weak against armor.',
    damageType: 'physical',
    targets: ['ground', 'air'],
    projectileSpeed: 700,
    tiers: [
      {
        cost: 100,
        damage: 12,
        cooldownSeconds: 0.8,
        range: 220,
      },
      {
        cost: 80,
        damage: 18,
        cooldownSeconds: 0.7,
        range: 240,
      },
      {
        cost: 140,
        damage: 28,
        cooldownSeconds: 0.6,
        range: 260,
      },
    ],
  },
  {
    schemaVersion: 1,
    id: 'mage',
    name: 'Mage',
    description: 'Magic bolts that cut through armor.',
    damageType: 'magic',
    targets: ['ground', 'air'],
    projectileSpeed: 550,
    tiers: [
      {
        cost: 150,
        damage: 30,
        cooldownSeconds: 1.5,
        range: 200,
      },
      {
        cost: 120,
        damage: 46,
        cooldownSeconds: 1.4,
        range: 215,
      },
      {
        cost: 200,
        damage: 70,
        cooldownSeconds: 1.3,
        range: 230,
      },
    ],
  },
  {
    schemaVersion: 1,
    id: 'cannon',
    name: 'Cannon',
    description: 'Slow area blasts. Cannot hit flying enemies.',
    damageType: 'explosive',
    targets: ['ground'],
    projectileSpeed: 400,
    tiers: [
      {
        cost: 175,
        damage: 35,
        cooldownSeconds: 2.4,
        range: 190,
        areaRadius: 60,
      },
      {
        cost: 140,
        damage: 55,
        cooldownSeconds: 2.3,
        range: 200,
        areaRadius: 70,
      },
      {
        cost: 230,
        damage: 85,
        cooldownSeconds: 2.1,
        range: 215,
        areaRadius: 80,
      },
    ],
  },
  {
    schemaVersion: 1,
    id: 'frost',
    name: 'Frost',
    description: 'Chills groups of enemies to slow them down.',
    damageType: 'magic',
    targets: ['ground', 'air'],
    projectileSpeed: 500,
    tiers: [
      {
        cost: 125,
        damage: 6,
        cooldownSeconds: 1.6,
        range: 180,
        areaRadius: 70,
        slow: {
          fraction: 0.3,
          durationSeconds: 2,
        },
      },
      {
        cost: 100,
        damage: 10,
        cooldownSeconds: 1.5,
        range: 195,
        areaRadius: 70,
        slow: {
          fraction: 0.4,
          durationSeconds: 2,
        },
      },
      {
        cost: 170,
        damage: 16,
        cooldownSeconds: 1.4,
        range: 210,
        areaRadius: 70,
        slow: {
          fraction: 0.5,
          durationSeconds: 2,
        },
      },
    ],
  },
];
