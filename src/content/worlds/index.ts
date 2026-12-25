import type { WorldDefinition } from '../schemas/world';

export const worlds: WorldDefinition[] = [
  {
    schemaVersion: 1,
    id: 'enchanted-forest',
    name: 'Enchanted Forest',
    description: 'Goblins stir beneath the old trees. Hold the forest road.',
    levelIds: ['forest-road', 'mill-crossing', 'misty-glade', 'twin-roads', 'guardian-grove'],
  },
];
