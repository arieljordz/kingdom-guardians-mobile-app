import type { ImageSourcePropType } from 'react-native';

/** Every picture in the game. Drawn by `npm run generate:art`; replace a file to replace its art. */
export type Picture = Extract<ImageSourcePropType, number>;

export const icons = {
  back: require('../../../assets/icons/back.png'),
  check: require('../../../assets/icons/check.png'),
  close: require('../../../assets/icons/close.png'),
  cooldown: require('../../../assets/icons/cooldown.png'),
  crown: require('../../../assets/icons/crown.png'),
  damage: require('../../../assets/icons/damage.png'),
  effects: require('../../../assets/icons/effects.png'),
  enemies: require('../../../assets/icons/enemies.png'),
  gold: require('../../../assets/icons/gold.png'),
  home: require('../../../assets/icons/home.png'),
  lives: require('../../../assets/icons/lives.png'),
  lock: require('../../../assets/icons/lock.png'),
  music: require('../../../assets/icons/music.png'),
  pause: require('../../../assets/icons/pause.png'),
  play: require('../../../assets/icons/play.png'),
  rally: require('../../../assets/icons/rally.png'),
  range: require('../../../assets/icons/range.png'),
  restart: require('../../../assets/icons/restart.png'),
  sell: require('../../../assets/icons/sell.png'),
  settings: require('../../../assets/icons/settings.png'),
  'shield-wall': require('../../../assets/icons/shield-wall.png'),
  sound: require('../../../assets/icons/sound.png'),
  star: require('../../../assets/icons/star.png'),
  'star-empty': require('../../../assets/icons/star-empty.png'),
  target: require('../../../assets/icons/target.png'),
  upgrade: require('../../../assets/icons/upgrade.png'),
  vibration: require('../../../assets/icons/vibration.png'),
  warning: require('../../../assets/icons/warning.png'),
  wave: require('../../../assets/icons/wave.png'),
} satisfies Record<string, Picture>;

export type IconName = keyof typeof icons;

const abilityIcons: Record<string, IconName> = { 'shield-wall': 'shield-wall', rally: 'rally' };

/** Content without its own art yet gets a plain sign instead of a crash. */
export function getAbilityIcon(abilityId: string): IconName {
  return abilityIcons[abilityId] ?? 'effects';
}

/** One picture per tower level. */
export const towerArt: Record<string, readonly [Picture, Picture, Picture]> = {
  archer: [
    require('../../../assets/towers/archer/level-1.png'),
    require('../../../assets/towers/archer/level-2.png'),
    require('../../../assets/towers/archer/level-3.png'),
  ],
  mage: [
    require('../../../assets/towers/mage/level-1.png'),
    require('../../../assets/towers/mage/level-2.png'),
    require('../../../assets/towers/mage/level-3.png'),
  ],
  cannon: [
    require('../../../assets/towers/cannon/level-1.png'),
    require('../../../assets/towers/cannon/level-2.png'),
    require('../../../assets/towers/cannon/level-3.png'),
  ],
  frost: [
    require('../../../assets/towers/frost/level-1.png'),
    require('../../../assets/towers/frost/level-2.png'),
    require('../../../assets/towers/frost/level-3.png'),
  ],
};

/** Towers turning and firing, to lay over the still pictures. See TOWER_ATTACKS. */
export const towerAttackArt: Record<string, readonly Picture[]> = {
  archer: [
    require('../../../assets/towers/archer/level-1-attack.webp'),
    require('../../../assets/towers/archer/level-2-attack.webp'),
  ],
  mage: [
    require('../../../assets/towers/mage/level-1-attack.webp'),
    require('../../../assets/towers/mage/level-2-attack.webp'),
    require('../../../assets/towers/mage/level-3-attack.webp'),
  ],
  cannon: [
    require('../../../assets/towers/cannon/level-1-attack.webp'),
    require('../../../assets/towers/cannon/level-2-attack.webp'),
    require('../../../assets/towers/cannon/level-3-attack.webp'),
  ],
  frost: [
    require('../../../assets/towers/frost/level-1-attack.webp'),
    require('../../../assets/towers/frost/level-2-attack.webp'),
    require('../../../assets/towers/frost/level-3-attack.webp'),
  ],
};

/** Towers without the part that turns, to lay their attack pictures over. */
export const towerBaseArt: Record<string, readonly Picture[]> = {
  cannon: [
    require('../../../assets/towers/cannon/level-1-base.png'),
    require('../../../assets/towers/cannon/level-2-base.png'),
    require('../../../assets/towers/cannon/level-3-base.png'),
  ],
};

export function getTowerArt(towerDefinitionId: string, level: number): Picture {
  return towerArt[towerDefinitionId]?.[level - 1] ?? icons.warning;
}

export const enemyArt: Record<string, Picture> = {
  goblin: require('../../../assets/enemies/goblin.png'),
  skeleton: require('../../../assets/enemies/skeleton.png'),
  orc: require('../../../assets/enemies/orc.png'),
  troll: require('../../../assets/enemies/troll.png'),
  'flying-monster': require('../../../assets/enemies/flying-monster.png'),
  'forest-guardian': require('../../../assets/enemies/forest-guardian.png'),
  jackal: require('../../../assets/enemies/jackal.png'),
  'sand-raider': require('../../../assets/enemies/sand-raider.png'),
  burrower: require('../../../assets/enemies/burrower.png'),
  'ice-golem': require('../../../assets/enemies/ice-golem.png'),
  'frost-wyvern': require('../../../assets/enemies/frost-wyvern.png'),
  'fire-imp': require('../../../assets/enemies/fire-imp.png'),
  'magma-brute': require('../../../assets/enemies/magma-brute.png'),
  dragon: require('../../../assets/enemies/dragon.png'),
};

/** The frames of each enemy's walk, or of its wing beat, in one picture. See WALK_SHEET. */
export const enemyWalkArt: Record<string, Picture> = {
  goblin: require('../../../assets/enemies/goblin-walk.png'),
  skeleton: require('../../../assets/enemies/skeleton-walk.png'),
  orc: require('../../../assets/enemies/orc-walk.png'),
  troll: require('../../../assets/enemies/troll-walk.png'),
  'flying-monster': require('../../../assets/enemies/flying-monster-walk.png'),
  'forest-guardian': require('../../../assets/enemies/forest-guardian-walk.png'),
  jackal: require('../../../assets/enemies/jackal-walk.webp'),
  'sand-raider': require('../../../assets/enemies/sand-raider-walk.webp'),
  burrower: require('../../../assets/enemies/burrower-walk.webp'),
  'ice-golem': require('../../../assets/enemies/ice-golem-walk.webp'),
  'frost-wyvern': require('../../../assets/enemies/frost-wyvern-walk.webp'),
  'fire-imp': require('../../../assets/enemies/fire-imp-walk.webp'),
  'magma-brute': require('../../../assets/enemies/magma-brute-walk.webp'),
  dragon: require('../../../assets/enemies/dragon-walk.webp'),
};

/** Enemies without one burst into dots instead. */
export const enemyDefeatArt: Record<string, Picture> = {
  goblin: require('../../../assets/enemies/goblin-defeat.webp'),
  skeleton: require('../../../assets/enemies/skeleton-defeat.webp'),
  orc: require('../../../assets/enemies/orc-defeat.webp'),
  troll: require('../../../assets/enemies/troll-defeat.webp'),
  'flying-monster': require('../../../assets/enemies/flying-monster-defeat.webp'),
  'forest-guardian': require('../../../assets/enemies/forest-guardian-defeat.webp'),
  jackal: require('../../../assets/enemies/jackal-defeat.webp'),
  'sand-raider': require('../../../assets/enemies/sand-raider-defeat.webp'),
  burrower: require('../../../assets/enemies/burrower-defeat.webp'),
  'ice-golem': require('../../../assets/enemies/ice-golem-defeat.webp'),
  'frost-wyvern': require('../../../assets/enemies/frost-wyvern-defeat.webp'),
  'fire-imp': require('../../../assets/enemies/fire-imp-defeat.webp'),
  'magma-brute': require('../../../assets/enemies/magma-brute-defeat.webp'),
  dragon: require('../../../assets/enemies/dragon-defeat.webp'),
};

export function getEnemyArt(enemyId: string): Picture {
  return enemyArt[enemyId] ?? icons.enemies;
}

interface HeroArt {
  readonly unit: Picture;
  readonly portrait: Picture;
  /** Without these, the hero keeps the still picture. */
  readonly walk?: Picture;
  readonly attack?: Picture;
}

export const heroArt: Record<string, HeroArt> = {
  'sir-aldric': {
    unit: require('../../../assets/heroes/sir-aldric/unit.png'),
    walk: require('../../../assets/heroes/sir-aldric/unit-walk.webp'),
    attack: require('../../../assets/heroes/sir-aldric/unit-attack.webp'),
    portrait: require('../../../assets/heroes/sir-aldric/portrait.png'),
  },
};

export function getHeroPortrait(heroId: string): Picture {
  return heroArt[heroId]?.portrait ?? icons.crown;
}

export const projectileArt: Record<string, Picture> = {
  arrow: require('../../../assets/projectiles/arrow.png'),
  'magic-orb': require('../../../assets/projectiles/magic-orb.png'),
  cannonball: require('../../../assets/projectiles/cannonball.png'),
  'ice-shard': require('../../../assets/projectiles/ice-shard.png'),
};

export const effectArt: Record<string, Picture> = {
  'arrow-hit': require('../../../assets/effects/arrow-hit.webp'),
  'magic-hit': require('../../../assets/effects/magic-hit.webp'),
  explosion: require('../../../assets/effects/explosion.webp'),
  'frost-hit': require('../../../assets/effects/frost-hit.webp'),
  'shield-wall': require('../../../assets/effects/shield-wall.webp'),
  rally: require('../../../assets/effects/rally.webp'),
  'root-slam': require('../../../assets/effects/root-slam.webp'),
  'fire-breath': require('../../../assets/effects/fire-breath.webp'),
  'build-dust': require('../../../assets/effects/build-dust.webp'),
  upgrade: require('../../../assets/effects/upgrade.webp'),
};

export const scenery = {
  tree: require('../../../assets/scenery/tree.png'),
  pine: require('../../../assets/scenery/pine.png'),
  bush: require('../../../assets/scenery/bush.png'),
  rock: require('../../../assets/scenery/rock.png'),
  cliff: require('../../../assets/scenery/cliff.png'),
  house: require('../../../assets/scenery/house.png'),
  banner: require('../../../assets/scenery/banner.png'),
  fence: require('../../../assets/scenery/fence.png'),
  cart: require('../../../assets/scenery/cart.png'),
  mushrooms: require('../../../assets/scenery/mushrooms.png'),
  flowers: require('../../../assets/scenery/flowers.png'),
  tuft: require('../../../assets/scenery/tuft.png'),
  cactus: require('../../../assets/scenery/cactus.png'),
  palm: require('../../../assets/scenery/palm.png'),
  sandstone: require('../../../assets/scenery/sandstone.png'),
  'desert-rock': require('../../../assets/scenery/desert-rock.png'),
  'dry-bush': require('../../../assets/scenery/dry-bush.png'),
  'dry-grass': require('../../../assets/scenery/dry-grass.png'),
  bones: require('../../../assets/scenery/bones.png'),
  tent: require('../../../assets/scenery/tent.png'),
  'snow-pine': require('../../../assets/scenery/snow-pine.png'),
  'snow-rock': require('../../../assets/scenery/snow-rock.png'),
  'snow-cliff': require('../../../assets/scenery/snow-cliff.png'),
  'ice-spikes': require('../../../assets/scenery/ice-spikes.png'),
  'burnt-tree': require('../../../assets/scenery/burnt-tree.png'),
  'lava-rock': require('../../../assets/scenery/lava-rock.png'),
  'lava-cliff': require('../../../assets/scenery/lava-cliff.png'),
  'ember-vent': require('../../../assets/scenery/ember-vent.png'),
  cave: require('../../../assets/scenery/cave.png'),
  gate: require('../../../assets/scenery/gate.png'),
  pad: require('../../../assets/scenery/pad.png'),
  'pad-open': require('../../../assets/scenery/pad-open.png'),
} satisfies Record<string, Picture>;

/** Repeating textures of the battlefield. */
export const ground = {
  grass: require('../../../assets/scenery/ground/grass.jpg'),
  dirt: require('../../../assets/scenery/ground/dirt.jpg'),
  sand: require('../../../assets/scenery/ground/sand.jpg'),
  clay: require('../../../assets/scenery/ground/clay.jpg'),
  snow: require('../../../assets/scenery/ground/snow.jpg'),
  'frozen-earth': require('../../../assets/scenery/ground/frozen-earth.jpg'),
  ash: require('../../../assets/scenery/ground/ash.jpg'),
  cinder: require('../../../assets/scenery/ground/cinder.jpg'),
} satisfies Record<string, Picture>;

export const backgrounds = {
  mainMenu: require('../../../assets/backgrounds/main-menu/castle.jpg'),
} satisfies Record<string, Picture>;

export const worldCards: Record<string, Picture> = {
  'enchanted-forest': require('../../../assets/backgrounds/enchanted-forest/card.jpg'),
  'desert-kingdom': require('../../../assets/backgrounds/desert-kingdom/card.jpg'),
  'frozen-mountains': require('../../../assets/backgrounds/frozen-mountains/card.jpg'),
  'volcanic-fortress': require('../../../assets/backgrounds/volcanic-fortress/card.jpg'),
};

/** Seen behind the levels of each world. */
const worldMaps: Record<string, Picture> = {
  'enchanted-forest': require('../../../assets/backgrounds/enchanted-forest/map.jpg'),
  'desert-kingdom': require('../../../assets/backgrounds/desert-kingdom/map.jpg'),
  'frozen-mountains': require('../../../assets/backgrounds/frozen-mountains/map.jpg'),
  'volcanic-fortress': require('../../../assets/backgrounds/volcanic-fortress/map.jpg'),
};

export function getWorldMap(worldId: string): Picture {
  return worldMaps[worldId] ?? backgrounds.mainMenu;
}

export function getWorldCard(worldId: string): Picture {
  return worldCards[worldId] ?? backgrounds.mainMenu;
}

export const emblem: Picture = require('../../../assets/ui/emblem.png');
export const stoneTexture: Picture = require('../../../assets/ui/panels/stone.jpg');
export const octagons = {
  idle: require('../../../assets/ui/buttons/octagon.png'),
  ready: require('../../../assets/ui/buttons/octagon-ready.png'),
} satisfies Record<string, Picture>;
