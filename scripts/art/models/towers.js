const m = require('../materials');
const { createRandom } = require('../random');
const { material, patterns } = require('../sculpt');
const {
  around,
  addStoneRing,
  addGrass,
  addArch,
  addWindow,
  addBanner,
  addLantern,
  addRivets,
} = require('./parts');

/** Towers stand on y = 224 of a 220 x 280 grid. Levels grow taller and gain gold trim. */
const TOWER = {
  width: 220,
  height: 280,
  pixelWidth: 240,
  ground: [110, 224],
  pitch: 37,
  isDetailed: true,
};

const { roundBricks, shingles } = patterns;

const roof = material('#2B5FC4', { pattern: shingles(40), shine: 0.25 });
/** The orb and the crystals flash when they fire. `flash` runs from 0 to 1. */
const createOrbSurface = (flash) =>
  material('#1F49F2', {
    pattern: patterns.swirl(13),
    glow: 0.85 + flash * 0.75,
    shine: 0.5,
    gloss: 40,
    tip: '#7A3CF5',
    tipAt: [0, 24],
  });
const magicSpark = material('#A98BFF', { glow: 1.5 });
const frostSpark = material('#C8F3FF', { glow: 1.3 });
const muzzleFire = material('#FFC04A', { glow: 1.6 });
const smoke = material('#B5ADA4', { pattern: patterns.mottled(12, 0.2, 0.4), shine: 0 });
const ridge = material('#1D418C', { shine: 0.3 });

/** The same round foundation as an empty build pad, laid from separate stones. */
function addBase(model, level) {
  model.cone(0, 0, 0, 72, 70, 12, m.darkStone(roundBricks(66, 14, 9)));
  addStoneRing(model, { y: 0, radius: 82, count: 19, height: 11, depth: 22, seed: 5 });
  addStoneRing(model, { y: 10, radius: 63, count: 15, height: 11, depth: 20, seed: 8 });
  if (level === 3) model.ring(0, 14, 0, 72, 2.6, m.gold);
  addGrass(model, -68, 47, 0.9);
  addGrass(model, 75, 35, 0.8);
  addGrass(model, 38, 74, 0.7);
  const moss = m.leaves('#3E5F24', '#5F8432', [-3, 4]);
  model.ball(-58, 13, 46, [9, 3, 7], moss, { rough: 2, roughSize: 4 });
  model.ball(64, 13, 36, [7, 3, 6], moss, { rough: 2, roughSize: 4 });
}

/** A round wall with a few stones that stick out. */
function addWall(model, { bottom, top, height, brick = 18, seed = 3 }) {
  model.cone(0, 20, 0, bottom, top, height, m.stone(roundBricks((bottom + top) / 2, brick, 12)));
  const random = createRandom(seed);
  around(model, 11, () => {
    const share = 0.2 + random() * 0.6;
    const radius = bottom + (top - bottom) * share;
    const surface = m.blocks[Math.floor(random() * m.blocks.length)];
    model.at({ y: 20 + height * share, z: radius - 1, ry: 0 }, () =>
      model.box(0, 0, 0, 13 + random() * 5, 9, 6, surface, { round: 2 }),
    );
  });
}

function addDoor(model, z, y = 20) {
  model.at({ y, z }, () => {
    model.box(0, 12, -7, 26, 32, 10, m.blocks[0], { round: 3 });
    addArch(model, 19, 17);
    model.box(0, 9, -2, 19, 20, 5, m.darkWood, { round: 1 });
    model.at({ y: 17, z: -2, rx: 90 }, () => model.cone(0, -2.5, 0, 9.5, 9.5, 5, m.darkWood));
    for (const band of [6, 16]) model.box(0, band, 1, 18, 2.6, 1.6, m.darkSteel, { round: 0.5 });
    model.ball(5, 11, 2, 1.8, m.gold);
  });
  model.box(0, 18, z + 9, 30, 9, 13, m.blocks[2], { round: 2 });
  model.box(0, 13, z + 19, 36, 8, 12, m.blocks[0], { round: 2 });
}

/** The archer in the still pictures: bow drawn, looking right and towards the player. */
const ARCHER_REST = { turn: 48, draw: 1, hasArrow: true };

/**
 * One shot, from the drawn bow to drawing it again. `draw` is how far the string is pulled and
 * `hand` where the right hand is when it is not on the string.
 */
const ARCHER_SHOT = [
  { draw: 1, hasArrow: true },
  { draw: 0, hasArrow: false, hand: [10, 29, 6] },
  { draw: 0, hasArrow: false, hand: [8, 38, -5] },
  { draw: 0, hasArrow: false, hand: [-4, 45, -9] },
  { draw: 0.1, hasArrow: true },
  { draw: 0.6, hasArrow: true },
];
/** Directions run clockwise on the map from the right, 45 degrees apart. */
const DIRECTIONS = 8;

function addArcher(model, y, { turn, draw, hasArrow, hand } = ARCHER_REST) {
  // Where the string is held. It runs straight between the ends of the bow when released.
  const nock = [-2 + 5 * draw, 26 + draw, 14 - 5 * draw];
  const grip = hand ?? [nock[0] + 2, nock[1], nock[2] + 3];
  model.at({ y, x: 2, ry: turn }, () => {
    model.cone(0, 0, 0, 11, 8, 24, m.leather);
    model.ring(0, 9, 0, 10, 1.8, m.darkWood);
    model.at({ y: 17, rz: 40 }, () => model.ring(0, 0, 0, 10, 1.5, m.darkWood));
    for (const side of [-1, 1]) {
      model.ball(side * 11, 25, 0, [6, 4.5, 6.5], m.leather);
      model.ring(side * 11, 23, 0, 5.4, 1, m.bronze);
    }
    model.melt(2, () => {
      model.ball(0, 37, 1, [8.6, 10, 9.4], m.skin);
      model.ball(0, 30, 4, [6, 4, 5], m.skin);
      model.ball(0, 36, 10.6, [1.8, 2.6, 2.2], m.skin);
    });
    // A hood that leaves the face free, and its collar.
    model.melt(3, () => {
      model.ball(0, 40, -6, [11.4, 12, 10], m.blue);
      model.ball(0, 47, -9, 5, m.blue);
      model.ball(0, 27, 0, [12.5, 5, 9.5], m.blue);
    });
    model.rod([-6, 46, 5], [6, 46.5, 5], 2.4, m.bark, { end: 1.8 });
    for (const side of [-1, 1]) {
      model.ball(side * 3.6, 38.4, 9.6, 1.5, m.black);
      model.rod([side * 1.6, 41, 10.4], [side * 6, 42, 9], 0.9, m.bark);
    }
    // A quiver with arrows on the back.
    model.at({ x: -8, y: 20, z: -11, rz: 18 }, () => {
      model.cone(0, 0, 0, 4.4, 5.4, 20, m.darkWood);
      for (const [x, z] of [
        [-2, 0],
        [2, 1],
        [0, -2],
      ]) {
        model.rod([x, 18, z], [x, 27, z], 0.8, m.bone);
        model.box(x, 27, z, 3, 5, 1, m.red, { round: 0.3 });
      }
    });
    model.rod([-12, 23, 2], [-2, 25, 22], 4, m.leather, { end: 3.4 });
    model.ball(-2, 25, 23, 3.8, m.skin);
    model.rod([12, 23, 2], [grip[0] + 1, grip[1], grip[2]], 4, m.leather, { end: 3.4 });
    model.ball(...grip, 3.6, m.skin);
    // The bow bends towards the enemy and its string is pulled back.
    for (const side of [-1, 1]) {
      model.rod([-2, 26, 25], [-2, 26 + side * 13, 22], 2, m.wood, { end: 1.7 });
      model.rod([-2, 26 + side * 13, 22], [-2, 26 + side * 21, 14], 1.7, m.wood, { end: 1 });
      model.rod([-2, 26 + side * 21, 14], nock, 0.45, m.bone);
    }
    if (!hasArrow) return;
    const tip = [-3, 26, nock[2] + 31];
    model.rod([nock[0], nock[1], nock[2] - 1], tip, 1, m.bone);
    model.at({ x: tip[0], y: tip[1], z: tip[2], rx: 90 }, () =>
      model.cone(0, 0, 0, 2.6, 0, 7, m.steel),
    );
  });
}

function buildArcher(model, level, pose) {
  addBase(model, level);
  const wall = 62 + level * 14;
  const top = 20 + wall;
  const trim = level === 3 ? m.gold : m.darkSteel;
  addWall(model, { bottom: 45, top: 37, height: wall });
  addStoneRing(model, { y: 20, radius: 49, count: 12, height: 8, depth: 12, seed: 4 });
  addDoor(model, 51);
  if (level > 1) addBanner(model, top - 24, 45, 0.95);
  else addWindow(model, top - 28, 40, 0.8);
  model.at({ ry: 48 }, () => addWindow(model, 20 + wall * 0.42, 40, 0.8));
  addLantern(model, -23, 48, 45);
  // The wooden lookout, wider than the tower, on slanted beams.
  around(
    model,
    8,
    () => {
      model.rod([0, top - 25, 36], [0, top - 1, 51], 3.6, m.beam);
      model.ball(0, top - 25, 37, 4.6, m.beam);
    },
    0.5,
  );
  model.cone(0, top - 6, 0, 40, 52, 11, m.beam);
  model.melt(0, () => {
    model.cone(0, top + 4, 0, 53, 55, 21, m.wood);
    model.cone(0, top + 9, 0, 47, 48, 40, m.darkWood, { isCut: true });
  });
  for (const y of [6, 20]) {
    model.ring(0, top + y, 0, 54, 2.2, trim);
    addRivets(model, top + y, 56, 16, level === 3 ? m.gold : m.steel);
  }
  // Pointed boards form the battlement.
  around(
    model,
    12,
    (index) => {
      const lean = (index % 3) - 1;
      model.at({ y: top + 26, z: 51.5, rz: lean * 2 }, () => {
        model.box(0, 0, 0, 14, 17, 6, m.wood, { round: 1.6 });
        model.box(0, 8.5, 0, 16, 3.4, 8, m.beam, { round: 1.2 });
      });
    },
    0.5,
  );
  addArcher(model, top + 12, pose);
  if (level < 3) return;
  for (const [x, z] of [
    [-38, 28],
    [38, 28],
    [-38, -28],
    [38, -28],
  ]) {
    model.box(x, top + 40, z, 6.4, 46, 6.4, m.beam);
    model.box(x, top + 34, z, 8.4, 3, 8.4, m.gold, { round: 0.8 });
    model.rod([x, top + 46, z], [x * 0.55, top + 60, z], 2.4, m.beam);
  }
  model.cone(0, top + 60, 0, 58, 5, 44, roof, { sides: 8 });
  around(
    model,
    8,
    () => {
      model.rod([0, top + 61, 62], [0, top + 103, 6], 2.6, ridge, { end: 1.8 });
      model.ball(0, top + 61, 62, 3.4, m.gold);
    },
    0.5,
  );
  model.ring(0, top + 61, 0, 57, 2.4, m.gold);
  model.cone(0, top + 101, 0, 7, 4, 5, m.gold);
  model.ball(0, top + 108, 0, 4.6, m.gold);
}

/** Sparks fly outwards from a point. They only add to the still picture. */
function addSparks(model, { y, radius, share, surface, count = 9 }) {
  if (share <= 0) return;
  // Turned towards the camera, so they spread evenly on the picture.
  model.at({ y, rx: -TOWER.pitch }, () => {
    for (let spark = 0; spark < count; spark++) {
      const angle = (spark / count) * Math.PI * 2 + 0.35;
      const reach = radius * (1 + share * (spark % 2 ? 0.75 : 0.5));
      const [x, rise] = [Math.cos(angle) * reach, Math.sin(angle) * reach + share * 8];
      const size = 3.6 * (1 - share) + 0.5;
      model.ball(x, rise, 16, size, surface);
      model.rod([x * 0.86, rise * 0.86, 16], [x, rise, 16], size * 0.3, surface, {
        end: size * 0.7,
      });
    }
  });
}

/** One shot of the magic towers: how bright they are and how far the sparks flew. */
const MAGIC_SHOT = [
  { flash: 0, share: 0 },
  { flash: 1, share: 0.1 },
  { flash: 0.8, share: 0.35 },
  { flash: 0.55, share: 0.6 },
  { flash: 0.3, share: 0.8 },
  { flash: 0.12, share: 0.95 },
];

function buildMage(model, level, { flash, share } = MAGIC_SHOT[0]) {
  addBase(model, level);
  const wall = 66 + level * 15;
  const top = 20 + wall;
  const trim = level > 1 ? m.gold : m.darkSteel;
  addWall(model, { bottom: 43, top: 27, height: wall, brick: 17, seed: 6 });
  addStoneRing(model, { y: 20, radius: 48, count: 12, height: 9, depth: 12, seed: 7 });
  // Buttresses with blue caps.
  around(
    model,
    4,
    () => {
      model.at({ z: 44, rx: -9 }, () => {
        model.box(0, 20 + wall * 0.22, 0, 11, wall * 0.5, 11, m.blocks[1], { round: 2 });
        model.box(0, 20 + wall * 0.48, 0, 13, 4, 13, m.paleStone(null), { round: 1.2 });
        model.cone(0, 22 + wall * 0.48, 0, 6, 0, 12, m.blue, { sides: 4, round: 0.6 });
      });
    },
    0.5,
  );
  addDoor(model, 49);
  addWindow(model, 20 + wall * 0.52, 35);
  for (const turn of [-62, 62]) {
    model.at({ ry: turn }, () => addWindow(model, 20 + wall * 0.6, 34, 0.8));
  }
  model.ring(0, 20 + wall * 0.9, 0, 30, 2.2, trim);
  // The collar carries glowing signs and a small battlement.
  model.cone(0, top - 6, 0, 28, 41, 12, m.paleStone(roundBricks(36, 16, 14)));
  model.cone(0, top + 5, 0, 43, 43, 9, m.blocks[1]);
  model.ring(0, top + 5, 0, 43, 1.9, trim);
  around(model, 10, () => {
    model.at({ y: top + 9.5, z: 43, rz: 45 }, () =>
      model.box(0, 0, 0, 4, 4, 2, m.window, { round: 0.4 }),
    );
  });
  around(
    model,
    10,
    () => {
      model.box(0, top + 17, 39, 11, 8, 7, m.paleStone(null), { round: 1.6 });
    },
    0.5,
  );
  model.cone(0, top + 12, 0, 20, 14, 7, trim);
  // Four claws hold the orb.
  around(
    model,
    4,
    () => {
      model.at({ y: top + 12 }, () => {
        model.cone(0, -1, 35, 7.5, 6, 6, trim);
        model.rod([0, 0, 35], [0, 20, 40], 5.6, m.blue, { end: 4.8 });
        model.ring(0, 17, 39, 5, 1.4, trim);
        model.rod([0, 20, 40], [0, 32, 34], 4.8, m.blue, { end: 3 });
        model.rod([0, 32, 34], [0, 39, 28], 2.8, trim, { end: 0.7 });
      });
    },
    0.5,
  );
  const orb = 18 + level * 2.5;
  model.ball(0, top + 32, 0, orb * (1 + flash * 0.14), createOrbSurface(flash));
  addSparks(model, { y: top + 32, radius: orb + 6, share, surface: magicSpark });
  // Sparks that circle the orb.
  around(
    model,
    5,
    (index) => {
      model.ball(0, top + 24 + (index % 3) * 9, orb + 5, 1.5, m.window);
    },
    0.3,
  );
  if (level > 1) {
    model.at({ y: top + 32, rx: 24, rz: 20 }, () => {
      model.ring(0, 0, 0, orb + 8, 1.7, m.gold);
      around(model, 3, () => model.ball(0, 0, orb + 8, 3, m.gold));
    });
  }
  if (level === 3) {
    model.at({ y: top + 32, rx: -30, rz: -28 }, () => model.ring(0, 0, 0, orb + 13, 1.7, m.gold));
    for (const side of [-1, 1]) {
      model.at({ x: side * 60, y: top + 18, z: 6 }, () => {
        model.ring(0, 0, 0, 7.6, 1.2, m.gold);
        model.cone(0, 0, 0, 8, 0, 18, m.violet, { sides: 5, round: 0.5 });
        model.at({ rx: 180 }, () =>
          model.cone(0, 0, 0, 8, 0, 14, m.violet, { sides: 5, round: 0.5 }),
        );
      });
    }
  }
}

/** A spoked wheel that faces x. */
function addWheel(model, x, y, z, trim) {
  model.at({ x, y, z, rz: 90 }, () => {
    model.ring(0, 0, 0, 15, 3, m.beam);
    model.ring(0, 0, 0, 17.4, 1.8, trim);
    around(model, 8, () => model.rod([0, 0, 0], [0, 0, 14], 1.9, m.wood));
    model.cone(0, -4, 0, 5, 5, 8, m.beam);
    model.ball(0, 4, 0, 3.4, trim);
    model.ball(0, -4, 0, 3.4, trim);
    addRivets(model, 0, 18.8, 8, m.steel, 1.2);
  });
}

function addBarrel(model, level) {
  const trim = level === 3 ? m.gold : m.bronze;
  const body = level === 1 ? m.iron : m.darkSteel;
  // Thick at the powder, narrow in the middle and wide at the mouth.
  model.cone(0, -38, 0, 25, 23.5, 28, body, { round: 3 });
  model.cone(0, -12, 0, 22, 20, 26, body);
  model.cone(0, 12, 0, 19.5, 18.5, 26, m.bronze);
  model.ball(0, -37, 0, [23, 12, 23], m.bronze);
  model.cone(0, -53, 0, 5, 7, 7, trim);
  model.ball(0, -55, 0, 6, trim);
  model.melt(0, () => {
    model.cone(0, 36, 0, 20, 26, 12, m.bronze, { round: 2 });
    model.cone(0, 47, 0, 26.5, 25, 8, trim, { round: 2.4 });
    model.cone(0, 41, 0, 14.5, 15.5, 30, m.void, { isCut: true });
  });
  for (const [y, radius] of [
    [-30, 25],
    [-11, 23.5],
    [13, 20.5],
    [36, 20.5],
  ]) {
    model.ring(0, y, 0, radius, 2.6, trim);
  }
  addRivets(model, -20.5, 24.4, 10, trim);
  // Handles, and the fuse with its spark on top.
  for (const side of [-1, 1]) {
    model.rod([side * 7, -6, -21], [side * 7, -2, -27], 1.8, trim);
    model.rod([side * 7, -2, -27], [side * 7, 6, -27], 1.8, trim);
    model.rod([side * 7, 6, -27], [side * 7, 10, -20], 1.8, trim);
  }
  model.rod([0, -30, -24], [0, -34, -33], 1.4, m.rope);
  model.ball(0, -35, -34, 2.6, m.ember);
}

/** The cannon in the still pictures: looking right and towards the player. */
const CANNON_REST = { turn: 52, recoil: 0, flash: 0, puff: 0 };
/** One shot of the cannon. `recoil` is how far it rolls back. */
const CANNON_SHOT = [
  { recoil: 0, flash: 0, puff: 0 },
  { recoil: 9, flash: 1, puff: 0 },
  { recoil: 6, flash: 0, puff: 0.5 },
  { recoil: 2, flash: 0, puff: 1 },
];

/** Fire and then smoke in front of the mouth, along the barrel. */
function addMuzzle(model, { flash, puff }) {
  if (flash > 0) {
    model.ball(0, 60, 0, [15, 17, 15], muzzleFire);
    for (let ray = 0; ray < 7; ray++) {
      const angle = (ray / 7) * Math.PI * 2;
      const [x, z] = [Math.cos(angle) * 17, Math.sin(angle) * 17];
      model.rod([0, 58, 0], [x, 78 + (ray % 2) * 6, z], 6, m.fire, { end: 0.8 });
    }
  }
  if (puff > 0) {
    const size = 14 - puff * 8;
    model.melt(5, () => {
      model.ball(0, 66 + puff * 8, -puff * 8, size, smoke);
      for (let cloud = 0; cloud < 5; cloud++) {
        const angle = (cloud / 5) * Math.PI * 2;
        const [x, z] = [Math.cos(angle) * 12, Math.sin(angle) * 12 - puff * 8];
        model.ball(x, 62 + puff * 9, z, size * 0.8, smoke, { rough: 1.4, roughSize: 10 });
      }
    });
  }
}

/** Without a pose, only the platform is built, to lay the turning cannon over. */
function buildCannon(model, level, pose = CANNON_REST) {
  addBase(model, level);
  const size = 0.92 + level * 0.08;
  const trim = level === 3 ? m.gold : m.darkSteel;
  model.cone(0, 20, 0, 54, 50, 14, m.plank);
  model.ring(0, 27, 0, 53, 2.4, trim);
  addRivets(model, 27, 55, 18, level === 3 ? m.gold : m.steel);
  if (level > 1) {
    around(
      model,
      9,
      (index) => {
        const surface = m.blocks[index % m.blocks.length];
        model.box(0, 19, 62, 25, 12, 13, surface, { round: 2.6 });
        model.box(-6.4, 29.5, 62, 11.6, 9, 12, m.blocks[(index + 1) % 4], { round: 2.4 });
        model.box(6.2, 28.5, 62, 11.4, 8, 12, m.blocks[(index + 2) % 4], { round: 2.4 });
      },
      0.5,
    );
  }
  // Cannonballs and a powder keg.
  model.at({ x: -34, y: 34, z: 25 }, () => {
    for (const [x, y, z] of [
      [-6, 5, 0],
      [6, 5, 0],
      [0, 5, 9],
      [0, 13, 3],
    ]) {
      model.ball(x, y, z, 6, m.darkSteel);
    }
  });
  model.at({ x: 30, y: 34, z: -30 }, () => {
    model.cone(0, 0, 0, 9, 11, 10, m.wood);
    model.cone(0, 9, 0, 11, 9, 10, m.wood);
    model.ring(0, 4, 0, 10.4, 1.4, m.darkSteel);
    model.ring(0, 15, 0, 10.4, 1.4, m.darkSteel);
  });
  if (level === 3) addBanner(model, 27, 71, 0.62, m.red);
  if (!pose) return;
  const { turn, recoil } = pose;
  const angle = (turn * Math.PI) / 180;
  const back = { x: -Math.sin(angle) * recoil, z: -Math.cos(angle) * recoil };
  model.at({ y: 34, ...back, ry: turn, s: size }, () => {
    for (const side of [-1, 1]) {
      // Stepped sides carry the barrel.
      model.box(side * 23, 13, -4, 8, 24, 52, m.plank, { round: 2 });
      model.box(side * 23, 28, 2, 8, 14, 34, m.plank, { round: 2 });
      model.box(side * 23, 36, 5, 10, 5, 20, trim, { round: 1.2 });
      for (const z of [-24, 16]) model.box(side * 23, 13, z, 9.6, 25, 4, trim, { round: 1 });
      model.at({ x: side * 27.6, y: 29, z: -8 }, () => model.ball(0, 0, 0, 1.9, m.steel));
      model.at({ x: side * 27.6, y: 29, z: 14 }, () => model.ball(0, 0, 0, 1.9, m.steel));
      addWheel(model, side * 31, 14, -4, trim);
    }
    model.rod([-34, 14, -4], [34, 14, -4], 3.4, m.darkSteel);
    model.box(0, 8, -20, 42, 8, 10, m.beam);
    model.at({ y: 40, rx: 64 }, () => {
      model.rod([-27, -2, 2], [27, -2, 2], 4.6, trim);
      addBarrel(model, level);
      addMuzzle(model, pose);
    });
  });
}

const facets = patterns.mottled(13, 0.7, 0);
const createIce = (flash) => ({
  body: material('#1B7FD6', {
    pattern: facets,
    shine: 1,
    gloss: 60,
    glow: 0.34 + flash * 0.7,
    tip: '#3FA6F0',
    tipAt: [0, 44],
  }),
  tip: material('#3FA6F0', {
    pattern: facets,
    shine: 1,
    gloss: 60,
    glow: 0.4 + flash * 0.8,
    tip: '#CFF3FF',
    tipAt: [2, 26],
  }),
});
const ice = createIce(0);

function addCrystal(model, x, y, z, radius, height, lean = 0, turn = 0, surfaces = ice) {
  const { body: crystal, tip: crystalTip } = surfaces;
  model.at({ x, y, z, rz: lean, ry: turn }, () => {
    const waist = height * 0.58;
    model.cone(0, 0, 0, radius * 0.68, radius, waist, crystal, { sides: 6, round: 0.4 });
    // A cut tip that is not quite in the middle looks grown, not made.
    model.at({ y: waist - 0.6, rz: 5 }, () =>
      model.cone(0, 0, 0, radius, 0, height * 0.44, crystalTip, { sides: 6, round: 0.4 }),
    );
    model.cone(radius * 0.62, 0, radius * 0.5, radius * 0.42, 0, height * 0.42, crystalTip, {
      sides: 5,
      round: 0.3,
    });
  });
}

function buildFrost(model, level, { flash, share } = MAGIC_SHOT[0]) {
  const lit = createIce(flash);
  addBase(model, level);
  const wall = 38 + level * 14;
  const top = 20 + wall;
  const trim = level > 1 ? m.gold : m.darkSteel;
  addWall(model, { bottom: 46, top: 33, height: wall, seed: 9 });
  addStoneRing(model, { y: 20, radius: 50, count: 12, height: 9, depth: 12, seed: 2 });
  addWindow(model, 20 + wall * 0.34, 42, 1.05);
  for (const turn of [-58, 58]) {
    model.at({ ry: turn }, () => addWindow(model, 20 + wall * 0.36, 41, 0.8));
  }
  model.cone(0, top - 6, 0, 33, 43, 13, m.paleStone(roundBricks(38, 16, 14)));
  model.ring(0, top + 6, 0, 43, 2.2, trim);
  // A battlement with snow on top and icicles below.
  around(
    model,
    10,
    (index) => {
      model.box(0, top + 12, 40, 14, 12, 8, m.blocks[index % 4], { round: 2 });
      model.ball(0, top + 18, 40, [7.4, 2.8, 4.6], m.snow, { rough: 1.6, roughSize: 5 });
    },
    0.5,
  );
  const random = createRandom(12);
  around(model, 14, () => {
    const length = 9 + random() * 13;
    model.at({ y: top + 3, z: 43, rx: 180 }, () =>
      model.cone(0, 0, 0, 2.9, 0, length, ice.body, { round: 0.3 }),
    );
  });
  addCrystal(model, 0, top + 4, 0, 17, 74 + level * 7, 3, 12, lit);
  addSparks(model, { y: top + 52, radius: 30, share, surface: frostSpark, count: 11 });
  const shards = 4 + level;
  for (let shard = 0; shard < shards; shard++) {
    const angle = (shard / shards) * Math.PI * 2 + 0.4;
    const [x, z] = [Math.sin(angle) * 23, Math.cos(angle) * 23];
    addCrystal(model, x, top + 4, z, 9.5, 38 + (shard % 3) * 9, -x * 0.7, shard * 25, lit);
  }
  for (const [x, z] of [
    [-41, 40],
    [46, 34],
    [12, 57],
  ]) {
    model.ball(x, 21, z, [10, 4.5, 7], m.snow, { rough: 3, roughSize: 5 });
  }
  if (level > 1) {
    for (const [x, z, height] of [
      [-60, 20, 34],
      [58, 26, 28],
      [-34, 54, 20],
      [40, 48, 18],
    ]) {
      addCrystal(model, x, 10, z, 8, height, -x * 0.25);
    }
  }
  if (level === 3) model.ring(0, 34, 0, 46, 2.4, m.gold);
}

const TOWERS = { archer: buildArcher, mage: buildMage, cannon: buildCannon, frost: buildFrost };

const pictures = Object.entries(TOWERS).flatMap(([id, build]) =>
  [1, 2, 3].map((level) => ({
    file: `towers/${id}/level-${level}.png`,
    ...TOWER,
    build: (model) => build(model, level),
  })),
);

/** How each tower attacks. `still` is the pose in the picture its sheet lies over. */
const ATTACKS = {
  archer: { shot: ARCHER_SHOT, directions: DIRECTIONS },
  mage: { shot: MAGIC_SHOT, directions: 1 },
  // The barrel reaches past the platform, so the picture below cannot show one.
  cannon: { shot: CANNON_SHOT, directions: DIRECTIONS, still: null },
  frost: { shot: MAGIC_SHOT, directions: 1 },
};

/**
 * Only the part of a tower that changes while it attacks, to lay over the still picture.
 * One row per direction and one column per step of the shot. `area` is in pixels of the still
 * picture and matches TOWER_ATTACKS in src/presentation/game/battleManifest.ts.
 */
function createAttackSheet(id, level, area) {
  const { shot, directions, still } = ATTACKS[id];
  const build = TOWERS[id];
  const scale = TOWER.pixelWidth / TOWER.width;
  const columns = shot.length;
  const frames = columns * directions;
  return {
    ...TOWER,
    file: `towers/${id}/level-${level}-attack.webp`,
    width: area.width / scale,
    height: area.height / scale,
    pixelWidth: area.width,
    ground: [TOWER.ground[0] - area.x / scale, TOWER.ground[1] - area.y / scale],
    hasShadow: false,
    sheet: { columns, frames },
    still: (model) => build(model, level, still),
    build: (model, share) => {
      const index = Math.round(share * frames);
      const turn = 90 - Math.floor(index / columns) * (360 / directions);
      build(model, level, { ...shot[index % columns], turn });
    },
  };
}

module.exports = [
  ...pictures,
  // The roof hides the archer of the highest level.
  createAttackSheet('archer', 1, { x: 56, y: 72, width: 128, height: 96 }),
  createAttackSheet('archer', 2, { x: 56, y: 60, width: 128, height: 96 }),
  createAttackSheet('mage', 1, { x: 56, y: 72, width: 128, height: 112 }),
  createAttackSheet('mage', 2, { x: 56, y: 58, width: 128, height: 112 }),
  createAttackSheet('mage', 3, { x: 56, y: 44, width: 128, height: 112 }),
  createAttackSheet('frost', 1, { x: 56, y: 70, width: 128, height: 128 }),
  createAttackSheet('frost', 2, { x: 56, y: 54, width: 128, height: 128 }),
  createAttackSheet('frost', 3, { x: 56, y: 38, width: 128, height: 128 }),
  ...[1, 2, 3].flatMap((level) => [
    {
      ...TOWER,
      file: `towers/cannon/level-${level}-base.png`,
      build: (model) => buildCannon(model, level, null),
    },
    createAttackSheet('cannon', level, { x: 20, y: 68, width: 200, height: 176 }),
  ]),
];
