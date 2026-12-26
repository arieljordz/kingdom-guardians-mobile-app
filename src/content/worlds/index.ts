import type { WorldDefinition } from '../schemas/world';

export const worlds: WorldDefinition[] = [
  {
    schemaVersion: 1,
    id: 'enchanted-forest',
    name: 'Enchanted Forest',
    description: 'Goblins stir beneath the old trees. Hold the forest road.',
    levelIds: ['forest-road', 'mill-crossing', 'misty-glade', 'twin-roads', 'guardian-grove'],
  },
  {
    schemaVersion: 1,
    id: 'desert-kingdom',
    name: 'Desert Kingdom',
    description: 'Armored raiders ride out of the dunes.',
    levelIds: ['dune-gate', 'oasis-bend', 'caravan-crossing', 'buried-temple', 'sunken-palace'],
  },
  {
    schemaVersion: 1,
    id: 'frozen-mountains',
    name: 'Frozen Mountains',
    description: 'Something old is waking under the ice.',
    levelIds: ['frostfall-pass', 'icefall-bridge', 'wyvern-ridge', 'frozen-lake', 'glacier-keep'],
  },
  {
    schemaVersion: 1,
    id: 'volcanic-fortress',
    name: 'Volcanic Fortress',
    description: 'The dragon waits behind walls of fire.',
    levelIds: ['cinder-road', 'ember-mines', 'lava-fork', 'ashen-gate', 'dragons-throne'],
  },
];
