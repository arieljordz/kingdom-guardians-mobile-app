import type { HeroDefinition } from '../schemas/hero';

export const heroes: HeroDefinition[] = [
  {
    schemaVersion: 1,
    id: 'sir-aldric',
    name: 'Sir Aldric',
    maxHealth: 300,
    speed: 130,
    respawnSeconds: 15,
    attack: {
      damage: 18,
      damageType: 'physical',
      cooldownSeconds: 0.9,
      range: 60,
      targets: ['ground'],
    },
    abilities: [
      {
        id: 'shield-wall',
        name: 'Shield Wall',
        description: 'Holds nearby ground enemies in place. Bosses are slowed.',
        radius: 110,
        durationSeconds: 3,
        cooldownSeconds: 25,
        effect: 'hold-ground-enemies',
        bossSlowFraction: 0.5,
      },
      {
        id: 'rally',
        name: 'Rally',
        description: 'Nearby towers attack faster for a short time.',
        radius: 200,
        durationSeconds: 6,
        cooldownSeconds: 30,
        effect: 'boost-tower-attack-speed',
        attackSpeedBonus: 0.3,
      },
    ],
  },
];
