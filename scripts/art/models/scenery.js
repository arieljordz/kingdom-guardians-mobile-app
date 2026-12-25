const m = require('../materials');
const { createRandom } = require('../random');
const { material, patterns } = require('../sculpt');
const {
  addArch,
  addBanner,
  addGrass,
  addLantern,
  addRivets,
  addStoneRing,
  addWindow,
  around,
} = require('./parts');

const { bricks, mottled, roundBricks, shingles } = patterns;
const PITCH = 30;

const slate = material('#2B5FC4', { pattern: shingles(30, 13, 10), shine: 0.25 });
const ridge = material('#1D418C', { shine: 0.3 });
const candle = material('#FFC65C', { glow: 1.1 });
const hay = material('#D2AC4C', { pattern: patterns.bark(2.5) });

// ---------- plants

/** From shade to sunlight. */
const treeLeaves = [
  m.leaves('#24521B', '#4A7C28', [-8, 10]),
  m.leaves('#30661F', '#699A33', [-8, 10]),
  m.leaves('#3E7826', '#8DB843', [-8, 10]),
];
const bushLeaves = [
  m.leaves('#2C5F22', '#4F8A30', [-6, 8]),
  m.leaves('#3C7628', '#78A63A', [-6, 8]),
  m.leaves('#4B882E', '#9AC44B', [-6, 8]),
];

/** Rounded masses covered in separate clumps of leaves, lighter towards the sun. */
function addFoliage(model, masses, { leaves, clump, seed }) {
  const random = createRandom(seed);
  for (const [x, y, z, radius] of masses) {
    model.ball(x, y, z, radius * 0.86, leaves[0], { rough: 5, roughSize: 6 });
    const count = Math.round((radius / clump) ** 2 * 3.4);
    for (let index = 0; index < count; index++) {
      const up = 1 - ((index + 0.5) / count) * 1.7;
      const angle = index * 2.4 + random() * 0.5;
      const flat = Math.sqrt(1 - up * up);
      const [dx, dz] = [Math.sin(angle) * flat, Math.cos(angle) * flat];
      // Nobody sees the back.
      if (dz < -0.55) continue;
      const light = up * 0.8 - dx * 0.45 + random() * 0.7;
      const surface = leaves[light > 0.75 ? 2 : light > 0 ? 1 : 0];
      const size = clump * (0.75 + random() * 0.45);
      const reach = radius - clump * 0.35;
      model.ball(
        x + dx * reach,
        y + up * reach,
        z + dz * reach,
        [size, size * 0.78, size],
        surface,
        { rough: 5, roughSize: 3.6 },
      );
    }
  }
}

function buildTree(model) {
  model.melt(5, () => {
    model.rod([0, 0, 0], [3, 58, 0], 11, m.bark, { end: 8, rough: 2 });
    for (const [angle, reach] of [
      [0.4, 22],
      [1.7, 17],
      [2.9, 18],
      [4.4, 22],
      [5.5, 18],
    ]) {
      const [x, z] = [Math.sin(angle) * reach, Math.cos(angle) * reach];
      model.rod([0, 9, 0], [x, 0, z], 6, m.bark, { end: 1.8, rough: 1.4 });
    }
    // Branches show between the leaves.
    model.rod([2, 44, 4], [-26, 66, 20], 5, m.bark, { end: 3 });
    model.rod([3, 46, 4], [28, 64, 18], 5, m.bark, { end: 3 });
  });
  model.ring(4, 27, 9, 3.4, 1.7, m.bark, { warp: (x, y, z) => [x, z, y], warpReach: 2 });
  addFoliage(
    model,
    [
      [0, 88, 0, 42],
      [-34, 77, 8, 28],
      [36, 80, 4, 29],
      [-14, 73, 28, 25],
      [22, 69, 26, 24],
      [-18, 118, -4, 27],
      [18, 122, 0, 25],
    ],
    { leaves: treeLeaves, clump: 9.5, seed: 21 },
  );
  addGrass(model, -17, 12, 0.8);
  addGrass(model, 16, 15, 0.7);
}

function buildPine(model) {
  const random = createRandom(31);
  model.at({ s: 1.05 }, () => addPine(model, random));
}

function addPine(model, random) {
  model.rod([0, 0, 0], [0, 126, 0], 8.5, m.bark, { rough: 2, end: 2 });
  for (const angle of [0.5, 2.2, 4, 5.4]) {
    model.rod([0, 7, 0], [Math.sin(angle) * 16, 0, Math.cos(angle) * 16], 5, m.bark, { end: 1.6 });
  }
  const tiers = 8;
  for (let tier = 0; tier < tiers; tier++) {
    const share = tier / (tiers - 1);
    const y = 30 + share * 98;
    const reach = 53 - share * 38;
    const needles = [
      m.leaves('#1B4631', '#3C7A41', [reach * 0.35, reach]),
      m.leaves('#235239', '#5B9A4E', [reach * 0.35, reach]),
    ];
    model.cone(0, y - 8, 0, reach * 0.62, 3, 30, needles[0], { rough: 6, roughSize: 5 });
    const count = 13 - Math.round(share * 6);
    around(
      model,
      count,
      () => {
        const length = reach * (0.86 + random() * 0.2);
        // Boughs hang down under their own weight and rise at the end.
        model.at({ y: y + random() * 5, rx: 112 - share * 14 + random() * 8 }, () =>
          model.cone(0, 0, 0, reach * 0.24 + 3, 0.5, length, needles[random() > 0.45 ? 1 : 0], {
            rough: 6,
            roughSize: 3.6,
            round: 0.5,
          }),
        );
      },
      (tier % 2) * 0.5,
    );
  }
  model.cone(0, 126, 0, 8, 0, 31, m.leaves('#235239', '#5B9A4E', [6, 26]), {
    rough: 5,
    roughSize: 3.6,
    round: 0.5,
  });
  addGrass(model, 15, 11, 0.7);
}

/** Five petals around a yellow middle, facing up and a little towards the player. */
function addBlossom(model, x, y, z, size, surface, lean = 24) {
  model.at({ x, y, z, s: size, rx: lean }, () => {
    around(model, 5, () =>
      model.at({ z: 4.2, rx: -14 }, () => model.ball(0, 0, 0, [3.3, 1.5, 3.7], surface)),
    );
    model.ball(0, 1, 0, 2.3, m.gold);
  });
}

function buildBush(model) {
  addFoliage(
    model,
    [
      [0, 21, 0, 23],
      [-22, 15, 6, 17],
      [22, 15, 4, 18],
      [4, 13, 18, 15],
    ],
    { leaves: bushLeaves, clump: 6.6, seed: 12 },
  );
  const pink = material('#E0567A', { shine: 0.3 });
  for (const [x, y, z] of [
    [-24, 28, 18],
    [-7, 39, 13],
    [14, 37, 14],
    [27, 27, 17],
    [7, 24, 33],
    [-12, 19, 24],
  ]) {
    addBlossom(model, x, y, z, 0.68, pink, 50);
  }
}

function addFlowerStem(model, x, z, height, lean) {
  const stem = material('#4E8B2F');
  model.rod([x, 0, z], [x + lean, height, z], 1.2, stem, { end: 0.9 });
  for (const side of [-1, 1]) {
    model.at({ x, y: height * 0.36, z, rz: side * -48, ry: side * 20 }, () =>
      model.ball(0, 5, 0, [2.4, 6.4, 1], m.grass),
    );
  }
}

function buildFlowers(model) {
  const random = createRandom(5);
  const blossoms = ['#E86A9A', '#F4E3A0', '#B57BE8', '#F08A3C'].map((color) =>
    material(color, { shine: 0.15 }),
  );
  for (let flower = 0; flower < 13; flower++) {
    const [x, z] = [(random() - 0.5) * 78, (random() - 0.5) * 46];
    const height = 12 + random() * 11;
    const lean = (random() - 0.5) * 5;
    addFlowerStem(model, x, z, height, lean);
    addBlossom(model, x + lean, height, z, 0.95, blossoms[flower % blossoms.length]);
  }
  for (const [x, z] of [
    [-30, 8],
    [-6, 16],
    [20, 12],
    [34, -4],
  ]) {
    addGrass(model, x, z, 0.75);
  }
}

function buildTuft(model) {
  const random = createRandom(9);
  const blades = [
    material('#4C8229', { tip: '#8DB843', tipAt: [2, 24] }),
    material('#659F36', { tip: '#BBD964', tipAt: [2, 24] }),
  ];
  for (let leaf = 0; leaf < 24; leaf++) {
    const [x, z] = [(random() - 0.5) * 32, (random() - 0.5) * 18];
    const lean = x * 0.32 + (random() - 0.5) * 5;
    const height = 13 + random() * 15;
    const surface = blades[leaf % 2];
    // Each blade bends outward halfway.
    model.rod([x, 0, z], [x + lean, height * 0.6, z], 2, surface, { end: 1.5 });
    model.rod([x + lean, height * 0.6, z], [x + lean * 2.3, height, z + 1], 1.5, surface, {
      end: 0.3,
    });
  }
  const white = material('#F2EDDC');
  for (const [x, z] of [
    [-7, 9],
    [9, 7],
  ]) {
    model.rod([x, 0, z], [x, 12, z], 0.8, blades[1]);
    addBlossom(model, x, 13, z, 0.6, white);
  }
}

function buildMushrooms(model) {
  const cap = material('#B3261E', { pattern: mottled(8, 0.35, 0.6), shine: 0.45, gloss: 24 });
  for (const [x, z, size, lean] of [
    [-12, 0, 1, 3],
    [18, 10, 0.68, -7],
    [6, 22, 0.45, 5],
  ]) {
    model.at({ x, z, s: size, rz: lean }, () => {
      model.melt(3, () => {
        model.cone(0, 0, 0, 8.4, 6, 24, m.bone);
        model.ball(0, 3, 0, [10, 5, 10], m.bone);
      });
      // A torn skirt on the stalk and gills under the cap.
      model.cone(0, 14, 0, 11, 6.4, 4, m.parchment, { rough: 1.6, roughSize: 4 });
      around(model, 22, () => model.box(0, 23.4, 14, 1.1, 4, 18, m.parchment, { round: 0.4 }));
      model.melt(0, () => {
        model.ball(0, 24, 0, [25, 20, 25], cap);
        model.box(0, 9, 0, 60, 30, 60, m.bone, { isCut: true });
      });
      for (const [dx, dy, dz, spot] of [
        [-10, 38, 10, 4],
        [9, 37, 13, 3.4],
        [0, 43.4, -2, 4.4],
        [-2, 31, 22, 3.6],
        [-19, 31, 9, 3],
        [18, 31, 11, 3.2],
        [13, 41, 0, 2.6],
        [7, 27.6, 23, 2],
      ]) {
        model.ball(dx, dy, dz, [spot, spot * 0.8, spot], m.bone);
      }
    });
  }
  addGrass(model, -30, 8, 0.8);
  addGrass(model, 32, 14, 0.7);
  addGrass(model, -6, 27, 0.6);
}

// ---------- rocks

const rockTones = ['#8D8A84', '#7D7B78', '#9A958B', '#858179'].map((color) =>
  material(color, { pattern: mottled(8, 0.5, 2) }),
);
const moss = m.leaves('#436B25', '#7FA83C', [-3, 5]);

/** A boulder split into flat faces, each a slightly different gray. */
function addRock(model, { x = 0, y = 0, z = 0, width, height, depth, seed, hasMoss = true }) {
  const random = createRandom(seed);
  const radii = [width * 0.62, height * 0.78, depth * 0.62];
  const middle = height * 0.35;
  const cut = (yaw, rise, share) => {
    const [a, b] = [(yaw * Math.PI) / 180, (rise * Math.PI) / 180];
    const direction = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
    const reach = Math.hypot(...direction.map((value, axis) => value * radii[axis])) * share;
    const surface = rockTones[Math.floor(random() * rockTones.length)];
    model.at({ ry: yaw }, () =>
      model.at({ rx: -rise }, () =>
        model.box(0, 0, reach + 60, 260, 260, 120, surface, { isCut: true, round: 0.4 }),
      ),
    );
  };
  model.at({ x, y: y + middle, z }, () => {
    model.melt(0, () => {
      model.ball(0, 0, 0, radii, rockTones[0]);
      const turn = random() * 60;
      for (let side = 0; side < 7; side++) {
        const yaw = turn + (side / 7) * 360 + random() * 22;
        cut(yaw, random() * 14, 0.74 + random() * 0.1);
        cut(yaw + 24, 36 + random() * 18, 0.74 + random() * 0.11);
      }
      cut(random() * 360, 82, 0.86);
      if (width < 60) return;
      // A short, uneven crack.
      model.at({ x: width * 0.1, y: height * 0.12, rz: -28, ry: 14 }, () =>
        model.box(0, 0, depth * 0.52, 1, height * 0.42, depth * 0.24, rockTones[1], {
          isCut: true,
          round: 0.3,
          rough: 3,
          roughSize: 5,
        }),
      );
    });
    if (!hasMoss) return;
    const top = height * 0.6;
    for (const [dx, dz, size] of [
      [-0.12, 0.02, 0.24],
      [0.12, 0.08, 0.17],
      [-0.02, 0.2, 0.13],
    ]) {
      model.ball(
        width * dx,
        top - Math.abs(dz) * height * 0.25,
        depth * dz,
        [width * size, 3.6, depth * size],
        moss,
        { rough: 5, roughSize: 5 },
      );
    }
  });
}

function addPebbles(model, places) {
  places.forEach(([x, z, size], index) =>
    addRock(model, {
      x,
      z,
      width: size * 1.5,
      height: size,
      depth: size * 1.3,
      seed: 60 + index,
      hasMoss: false,
    }),
  );
}

function buildRock(model) {
  addRock(model, { x: -8, width: 69, height: 41, depth: 56, seed: 4 });
  addRock(model, { x: 28, z: 14, width: 44, height: 23, depth: 36, seed: 9, hasMoss: false });
  addPebbles(model, [
    [-30, 26, 9],
    [6, 30, 7],
  ]);
  addGrass(model, -40, 14, 0.8);
  addGrass(model, 12, 27, 0.7);
}

function buildCliff(model) {
  addRock(model, { x: -32, z: -10, width: 102, height: 92, depth: 78, seed: 14 });
  addRock(model, { x: 36, z: -8, width: 88, height: 62, depth: 70, seed: 27 });
  addRock(model, { x: -6, z: 34, width: 78, height: 43, depth: 54, seed: 33 });
  addRock(model, { x: 64, z: 26, width: 46, height: 27, depth: 38, seed: 45, hasMoss: false });
  addPebbles(model, [
    [-62, 36, 14],
    [34, 50, 11],
    [-38, 50, 9],
  ]);
  addGrass(model, -74, 22, 1);
  addGrass(model, 24, 46, 0.9);
  addGrass(model, 84, 38, 0.8);
  // A small plant found a crack to grow in.
  addFoliage(model, [[12, 48, 16, 11]], { leaves: bushLeaves, clump: 5, seed: 3 });
}

// ---------- buildings

/** An iron basket with a fire in it. */
function addTorch(model, x, y, z, size = 1) {
  model.at({ x, y, z, s: size }, () => {
    model.rod([0, -10, -4], [0, 0, 0], 1.9, m.darkSteel);
    model.cone(0, -2, 0, 3, 5.4, 6, m.darkSteel);
    model.ring(0, 4, 0, 5.4, 1, m.iron);
    model.melt(2, () => {
      model.ball(0, 7, 0, [4.4, 5, 4.4], m.fire);
      model.rod([0, 9, 0], [1, 18, 0], 3, m.fire, { end: 0.4 });
    });
    model.ball(0, 6, 2, [2.4, 3.4, 2.6], candle);
  });
}

/** Pointed roof with ridges, a gold rim and a flag pole. */
function addRoundRoof(model, { y, radius, height, ribs = 8 }) {
  model.cone(0, y, 0, radius, 1.5, height, slate);
  around(
    model,
    ribs,
    () => {
      model.rod([0, y + 1, radius], [0, y + height - 2, 1.5], 1.5, ridge, { end: 0.9 });
      model.ball(0, y + 1, radius, 2, m.gold);
    },
    0.5,
  );
  model.ring(0, y + 0.6, 0, radius, 1.5, m.gold);
  model.ball(0, y + height, 0, 3, m.gold);
}

function addBattlement(model, { radius, y, count }) {
  around(model, count, (index) => {
    const stone = m.blocks[index % m.blocks.length];
    model.box(0, y + 6, radius - 5, 12, 14, 10, stone, { round: 2 });
    model.box(0, y + 13, radius - 5, 13.6, 3, 11.6, m.paleStone(null), { round: 1 });
  });
}

/** Stones at the corners of a wall, long and short in turn. */
function addCornerStones(model, x, z, height, size = 1) {
  for (let row = 0; row * 11 * size < height - 6; row++) {
    const isLong = row % 2 === 0;
    model.box(
      x,
      5.5 * size + row * 11 * size,
      z,
      (isLong ? 17 : 12) * size,
      10 * size,
      (isLong ? 12 : 17) * size,
      m.blocks[row % 4],
      { round: 1.8 },
    );
  }
}

/** Ivy that climbs a wall. */
function addIvy(model, spots) {
  for (const [x, y, z, size] of spots) {
    model.ball(x, y, z, [size, size * 0.9, size * 0.45], bushLeaves[size > 7 ? 1 : 0], {
      rough: 4,
      roughSize: 3,
    });
  }
}

/** The kingdom's gate, which the player defends. */
function buildGate(model) {
  const stone = m.stone(bricks(18, 12));
  const round = m.stone(roundBricks(30, 17, 12));
  model.melt(0, () => {
    model.box(0, 44, 0, 100, 88, 40, stone);
    model.box(0, 18, 0, 46, 60, 70, m.void, { isCut: true });
    model.at({ y: 48, rx: 90 }, () => model.cone(0, -40, 0, 23, 23, 80, m.void, { isCut: true }));
  });
  // Double doors with nailed iron bands and ring handles.
  for (const side of [-1, 1]) {
    model.box(side * 12, 36, 6, 23, 72, 5, m.wood, { round: 1 });
    for (const y of [14, 34, 54]) {
      model.box(side * 12, y, 9, 22, 4.6, 2.6, m.darkSteel, { round: 0.8 });
      for (const x of [4, 12, 20]) model.ball(side * x, y, 10.6, 1.4, m.steel);
    }
    model.at({ x: side * 5, y: 27, z: 11, rx: 90 }, () => model.ring(0, 0, 0, 3.6, 1, m.gold));
    addCornerStones(model, side * 27, 21, 46, 0.72);
  }
  // Separate stones form the arch, with a crowned one in the middle.
  for (let index = 0; index < 9; index++) {
    const angle = -80 + index * 20;
    model.at({ y: 48, z: 21, rz: -angle }, () =>
      model.box(0, 27.5, 0, 9.4, index === 4 ? 14 : 10.4, 9, m.blocks[(index * 3) % 4], {
        round: 1.6,
      }),
    );
  }
  model.box(0, 90, 0, 108, 8, 46, m.paleStone(bricks(18, 12)));
  // Small supports under the walkway.
  for (let x = -42; x <= 42; x += 12) {
    model.box(x, 83, 22, 5, 8, 7, m.paleStone(null), { round: 1.2 });
  }
  [-38, -19, 0, 19, 38].forEach((x, index) => {
    model.box(x, 100, 18, 12, 14, 9, m.blocks[index % 4], { round: 2 });
    model.box(x, 107, 18, 13.6, 3, 10.6, m.paleStone(null), { round: 1 });
  });
  for (const side of [-1, 1]) {
    model.at({ x: side * 66 }, () => {
      model.cone(0, 0, 0, 34, 31, 118, round);
      addStoneRing(model, {
        y: 0,
        radius: 38,
        count: 11,
        height: 11,
        depth: 12,
        seed: side > 0 ? 3 : 16,
      });
      model.cone(0, 108, 0, 31, 38, 12, m.paleStone(roundBricks(35, 17, 10)));
      model.ring(0, 107, 0, 31.6, 2, m.paleStone(null));
      addBattlement(model, { radius: 38, y: 120, count: 10 });
      addRoundRoof(model, { y: 124, radius: 30, height: 51 });
      const random = createRandom(side > 0 ? 8 : 5);
      around(model, 9, () => {
        const y = 24 + random() * 72;
        model.box(0, y, 32.6 - y * 0.022, 12 + random() * 5, 9, 5, m.blocks[1], { round: 1.8 });
      });
      model.at({ ry: side * 60 }, () => addWindow(model, 74, 31, 0.8));
      model.at({ z: 34 }, () => addBanner(model, 72, 1, 0.95, side < 0 ? m.blue : m.red));
    });
    addTorch(model, side * 33, 50, 28, 0.95);
  }
  addIvy(model, [
    [-93, 16, 22, 9],
    [-91, 28, 20, 7],
    [-94, 40, 13, 6],
    [-87, 22, 27, 6],
    [92, 13, 23, 8],
    [94, 24, 17, 6],
  ]);
  // Worn paving in front of the doors.
  for (const [x, z, width] of [
    [-13, 33, 23],
    [11, 34, 21],
    [-2, 45, 25],
  ]) {
    model.box(x, 0.6, z, width, 3, 10, m.blocks[Math.abs(x) % 4], { round: 1.4 });
  }
  addGrass(model, -36, 34, 0.9);
  addGrass(model, 100, 26, 0.8);
}

function addBarrel(model, x, y, z, size = 1) {
  model.at({ x, y, z, s: size }, () => {
    model.cone(0, 0, 0, 10.4, 12.6, 14, m.wood);
    model.cone(0, 13.6, 0, 12.6, 10.4, 14, m.wood);
    model.cone(0, 26, 0, 9, 9, 1.4, m.darkWood, { round: 0.4 });
    for (const band of [4, 10, 18, 24]) {
      model.ring(0, band, 0, band === 4 || band === 24 ? 11 : 12.4, 1.3, m.darkSteel);
    }
  });
}

function buildHouse(model) {
  const plaster = material('#CDB78E', { pattern: mottled(7, 0.45, 1.2) });
  const roof = material('#2B5FC4', { pattern: shingles(42, 13, 10), shine: 0.2 });
  model.at({ ry: 28 }, () => {
    model.box(0, 18, 0, 84, 36, 66, m.stone(bricks(18, 12)));
    for (const [x, z] of [
      [-41, 32],
      [41, 32],
      [41, -32],
    ]) {
      addCornerStones(model, x, z, 38, 0.8);
    }
    // The timber floor stands out over the stone one.
    model.box(0, 52, 0, 82, 34, 64, plaster);
    for (const x of [-41, -14, 14, 41]) model.box(x, 52, 32, 6, 36, 6, m.beam);
    for (const z of [-31, 0, 31]) model.box(42, 52, z, 6, 36, 6, m.beam);
    for (const y of [36, 68]) {
      model.box(0, y, 33, 90, 6, 6, m.plank);
      model.box(43, y, 0, 6, 6, 72, m.plank);
    }
    for (const x of [-34, -12, 12, 34]) {
      model.rod([x, 24, 33], [x, 34, 38], 2.4, m.beam);
      model.box(x, 34, 35, 5, 5, 9, m.beam, { round: 1 });
    }
    // Slanted beams fill the outer fields.
    for (const side of [-1, 1]) {
      model.rod([side * 37, 41, 33.4], [side * 18, 64, 33.4], 2.4, m.beam);
    }
    model.rod([43.4, 41, -27], [43.4, 64, -5], 2.4, m.beam);
    // Lit windows with shutters and a flower box.
    const addHouseWindow = () => {
      model.box(0, 0, 0, 15, 17, 3, candle, { round: 0.8 });
      model.box(0, 0, 1.6, 1.6, 18, 1.8, m.beam, { round: 0.4 });
      model.box(0, 0, 1.6, 16, 1.6, 1.8, m.beam, { round: 0.4 });
      for (const side of [-1, 1]) {
        model.box(side * 10.6, 0, 1.4, 5.4, 18, 2, ridge, { round: 0.6 });
        model.box(side * 10.6, 4, 2.4, 5, 1.6, 1, m.gold, { round: 0.3 });
      }
      model.box(0, -11, 3, 19, 5, 6, m.plank, { round: 1 });
    };
    model.at({ y: 54, z: 34 }, () => {
      addHouseWindow();
      for (const x of [-6, 0, 6]) {
        model.ball(x, -7, 4, [4, 3, 3], bushLeaves[1], { rough: 2, roughSize: 3 });
        model.ball(x + 1, -5, 6.4, 1.9, m.red);
      }
    });
    model.at({ x: 44.4, y: 54, z: 15, ry: 90, s: 0.82 }, addHouseWindow);
    // The door, with an arch, steps and a lamp.
    model.at({ x: -21, z: 34 }, () => {
      addArch(model, 18, 16);
      model.box(0, 9, -1, 18, 20, 4, m.darkWood, { round: 1 });
      model.at({ y: 16, z: -1, rx: 90 }, () => model.cone(0, -2, 0, 9, 9, 4, m.darkWood));
      for (const y of [6, 15]) model.box(0, y, 1.4, 17, 2.2, 1.4, m.darkSteel, { round: 0.4 });
      model.ball(5, 11, 2, 1.6, m.gold);
      model.box(0, 1.6, 8, 26, 4, 9, m.blocks[2], { round: 1.4 });
      addLantern(model, 18, 26, 6);
    });
    // The roof has ridges along its corners, a wooden edge and a small window.
    model.at({ y: 69 }, () => {
      model.cone(0, 0, 0, 53, 5, 52, roof, { sides: 4 });
      model.cone(0, -2.4, 0, 53.6, 52, 4, m.beam, { sides: 4, round: 0.8 });
      for (const [x, z] of [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ]) {
        model.rod([x * 52, 1.4, z * 52], [x * 5, 50.6, z * 5], 3, ridge, { end: 2.6 });
        model.ball(x * 52, 1.4, z * 52, 3.2, m.gold);
      }
      model.box(0, 52, 0, 15, 4, 15, ridge, { round: 1.4 });
      model.ball(0, 56, 0, 3.4, m.gold);
      model.at({ x: 2, y: 13, z: 40 }, () => {
        model.box(0, 4, -4, 18, 16, 18, plaster, { round: 1 });
        model.box(0, 5, 5.4, 8, 9, 2, candle, { round: 0.6 });
        model.box(0, 5, 6.4, 1.4, 10, 1.2, m.beam, { round: 0.3 });
        for (const side of [-1, 1]) {
          model.at({ x: side * 6, y: 15, z: -3, rz: side * -40 }, () =>
            model.box(0, 0, 0, 18, 3, 24, m.blue, { round: 0.8 }),
          );
          model.box(side * 8.4, 4, 5, 2.4, 15, 3, m.beam, { round: 0.6 });
        }
      });
    });
    model.at({ x: 24, z: -12 }, () => {
      model.box(0, 104, 0, 14, 38, 14, m.stone(bricks(11, 8)));
      model.box(0, 122, 0, 18, 4, 18, m.paleStone(null), { round: 1.2 });
      model.box(0, 125, 0, 9, 3, 9, m.void);
    });
    addBarrel(model, 26, 0, 44, 0.72);
    addIvy(model, [
      [44, 12, -14, 8],
      [44, 24, -18, 6],
      [44, 32, -13, 5],
    ]);
    addGrass(model, -44, 40, 0.9);
    addGrass(model, 47, 34, 0.8);
  });
}

function addSkullSign(model) {
  model.melt(2, () => {
    model.ball(0, 6, 0, [24, 21, 22], m.bone);
    model.box(0, -13, 7, 21, 13, 17, m.bone, { round: 5 });
    for (const side of [-1, 1]) model.ball(side * 9.4, 4, 20, [7.6, 8, 8], m.void, { isCut: true });
    model.cone(0, -7, 21, 3.6, 0, 8, m.void, { isCut: true, round: 0 });
  });
  for (const side of [-1, 1]) {
    model.ball(side * 9.4, 4, 15, [7, 7.4, 5], m.void);
    // Bull horns.
    model.rod([side * 20, 14, 0], [side * 38, 18, 2], 6, m.bone, { end: 4.6 });
    model.rod([side * 38, 18, 2], [side * 46, 34, 6], 4.6, m.bone, { end: 0.8 });
  }
  for (const x of [-6, -2, 2, 6]) model.box(x, -18, 15, 1, 6, 3, m.void, { round: 0.3 });
}

/** Where ground enemies come from. */
function buildCave(model) {
  const stone = rockTones[0];
  model.melt(7, () => {
    model.ball(0, 30, -34, [84, 82, 50], stone, { rough: 16, roughSize: 20 });
    model.ball(-62, 18, -14, [36, 50, 34], stone, { rough: 12, roughSize: 15 });
    model.ball(62, 14, -12, [36, 44, 34], stone, { rough: 12, roughSize: 15 });
    model.at({ y: 22, z: 18, rx: 90 }, () =>
      model.cone(0, -60, 0, 36, 40, 90, m.void, { isCut: true }),
    );
  });
  model.box(0, 30, -28, 90, 90, 4, m.void);
  // Broken slabs lean on the hill and frame the entrance.
  for (const rock of [
    { x: -72, z: 4, width: 48, height: 48, depth: 44, seed: 71 },
    { x: 73, z: 6, width: 46, height: 40, depth: 42, seed: 82 },
    { x: -44, y: 52, z: -14, width: 54, height: 36, depth: 44, seed: 93 },
    { x: 32, y: 66, z: -26, width: 72, height: 62, depth: 52, seed: 24 },
    { x: 52, y: 40, z: -8, width: 44, height: 34, depth: 38, seed: 57 },
    { x: -8, y: 78, z: -24, width: 52, height: 34, depth: 44, seed: 66 },
  ]) {
    addRock(model, rock);
  }
  for (const side of [-1, 1]) {
    model.at({ x: side * 43, z: 22, rz: side * 5 }, () => {
      model.box(0, 30, 0, 13, 62, 13, m.beam);
      model.box(0, 3, 0, 18, 9, 18, m.blocks[1], { round: 2 });
      for (const y of [52, 56, 60]) model.box(0, y, 0, 15, 3, 15, m.rope, { round: 1.4 });
      for (const y of [16, 30]) model.ball(0, y, 7, 1.7, m.darkSteel);
      addTorch(model, 0, 66, 4, 0.8);
    });
    model.rod([side * 38, 42, 25], [side * 22, 60, 25], 3.4, m.beam);
    model.ball(side * 9, 30, -22, 4, material('#FF5A2A', { glow: 1.6 }));
    model.ball(side * 24, 20, -23, 2.6, material('#FF5A2A', { glow: 1.6 }));
  }
  model.at({ y: 62, z: 24, rz: 3 }, () => {
    model.box(0, 0, 0, 104, 13, 14, m.plank);
    for (const x of [-49, 49]) model.box(x, 0, 0, 5, 15, 16, m.darkSteel, { round: 1 });
    for (const x of [-26, 27]) model.box(x, 0, 0, 7, 14.6, 15.6, m.rope, { round: 1.4 });
  });
  model.at({ y: 66, z: 34, s: 0.52 }, () => addSkullSign(model));
  // Stone teeth hang from the roof of the cave.
  for (const [x, length] of [
    [-26, 13],
    [-14, 9],
    [15, 10],
    [27, 14],
  ]) {
    model.at({ x, y: 57, z: 14, rx: 180 }, () =>
      model.cone(0, 0, 0, 4.4, 0, length, rockTones[1], { round: 0.4 }),
    );
  }
  // Bones by the entrance.
  for (const [x, z, turn] of [
    [-22, 36, 24],
    [20, 41, -38],
  ]) {
    model.at({ x, y: 2.4, z, ry: turn }, () => {
      model.rod([-8, 0, 0], [8, 0, 0], 1.8, m.bone);
      for (const side of [-1, 1]) {
        for (const lift of [-1.6, 1.6]) model.ball(side * 9, 0, lift, 2.4, m.bone);
      }
    });
  }
  addGrass(model, -90, 30, 1);
  addGrass(model, 86, 32, 1);
}

function addPoleBanner(model) {
  addStoneRing(model, { y: 0, radius: 13, count: 6, height: 7, depth: 9, seed: 4 });
  model.rod([0, 0, 0], [0, 112, 0], 3.4, m.beam);
  for (const y of [18, 21, 24]) model.ring(0, y, 0, 3.6, 1.2, m.rope);
  model.rod([-21, 98, 0], [21, 98, 0], 2.6, m.beam);
  for (const side of [-1, 1]) {
    model.rod([side * 14, 98, 1], [side * 14, 91, 4], 1, m.rope);
    model.rod([0, 110, 0], [side * 17, 99, 0], 0.8, m.rope);
  }
  model.cone(0, 111, 0, 4, 3, 3, m.gold);
  model.cone(0, 113, 0, 4, 0, 9, m.gold, { sides: 4, round: 0.4 });
  model.at({ y: 72, z: 5, s: 1.25 }, () => addBanner(model, 0, 0, 1));
}

function buildBanner(model) {
  addPoleBanner(model);
  addGrass(model, -14, 6, 0.7);
  addGrass(model, 13, 8, 0.8);
}

function buildFence(model) {
  [-46, 0, 46].forEach((x, index) => {
    model.at({ x, rz: x * 0.06 + (index - 1) * 1.5 }, () => {
      model.rod([0, 0, 0], [0, 29, 0], 5, m.beam, { rough: 1.2, roughSize: 5 });
      model.cone(0, 28, 0, 5, 1.6, 7, m.wood, { sides: 6, round: 0.8 });
      for (const y of [22, 25, 28]) model.ring(0, y, 1, 5.4, 1.1, m.rope);
      model.ball(0, 13, 7.6, 1.5, m.darkSteel);
    });
  });
  for (const [y, lean, tint] of [
    [13, 2, m.plank],
    [25, -2, m.plank],
  ]) {
    model.at({ y, z: 5, rz: lean }, () => {
      model.melt(0, () => {
        model.box(0, 0, 0, 112, 6.4, 3.6, tint, { round: 1.2, rough: 1, roughSize: 7 });
        // A chipped edge.
        model.at({ x: 24, y: 4, rz: 45 }, () =>
          model.box(0, 0, 0, 5, 5, 9, tint, { isCut: true, round: 0.3 }),
        );
      });
      for (const x of [-46, 46]) model.ball(x, 0, 2.4, 1.3, m.darkSteel);
    });
  }
  for (const x of [-49, -4, 42, 20]) addGrass(model, x, 7, 0.75);
}

function buildCart(model) {
  model.at({ ry: -26 }, () => {
    model.box(0, 24, 0, 66, 6, 38, m.plank);
    model.box(0, 20, 0, 60, 4, 8, m.beam);
    for (const side of [-1, 1]) {
      // Side boards between posts.
      for (const y of [30, 37]) {
        model.box(0, y, side * 19, 66, 6, 3, m.plank, { round: 1 });
      }
      for (const x of [-31, 0, 31]) {
        model.box(x, 33, side * 21, 5, 18, 3.4, m.beam, { round: 1 });
        model.ball(x, 37, side * 23, 1.2, m.steel);
      }
      model.at({ x: 12, y: 18, z: side * 25, rx: 90 }, () => {
        model.ring(0, 0, 0, 14.6, 2.8, m.beam);
        model.ring(0, 0, 0, 16.8, 1.5, m.darkSteel);
        around(model, 8, () => model.rod([0, 0, 0], [0, 0, 14], 1.8, m.wood));
        model.cone(0, -4, 0, 4.6, 4.6, 8, m.beam);
        model.ball(0, side * 4, 0, 3, m.darkSteel);
        addRivets(model, 0, 18, 8, m.steel, 1);
      });
      model.rod([-32, 24, side * 12], [-66, 10, side * 12], 2.8, m.beam);
      model.rod([-60, 12.4, side * 12], [-66, 10, side * 12], 3.4, m.rope);
    }
    model.rod([12, 18, -27], [12, 18, 27], 2.6, m.darkSteel);
    model.rod([-52, 15.6, -12], [-52, 15.6, 12], 2, m.beam);
    addBarrel(model, -16, 27, -4, 0.92);
    addBarrel(model, 14, 27, 5, 0.92);
    // A sack and some straw.
    model.melt(3, () => {
      model.ball(27, 33, -9, [9, 8, 8], m.cloth);
      model.ball(27, 41, -9, [3, 4, 3], m.cloth);
    });
    model.ring(27, 39.6, -9, 3, 1, m.rope);
    model.ball(0, 28, 12, [22, 3.4, 6], hay, { rough: 3, roughSize: 3 });
    for (const x of [-9, 1, 25]) model.rod([x, 29, 14], [x - 6, 27, 25], 0.8, hay);
  });
}

// ---------- build pads

/** A raised stone foundation with a hammer mark: clearly a place to build. */
function buildPad(model, isOpen) {
  const gold = ['#C98A1E', '#D79A2B', '#BB7C18'].map((color) =>
    material(color, { pattern: mottled(7, 0.35, 1.4), glow: 0.5, shine: 0.5 }),
  );
  // The same stones, in the same places, as the foundation of a finished tower.
  model.cone(0, 0, 0, 72, 70, 12, isOpen ? gold[2] : m.darkStone(roundBricks(66, 14, 9)));
  addStoneRing(model, {
    y: 0,
    radius: 82,
    count: 19,
    height: 11,
    depth: 22,
    seed: 5,
    surfaces: isOpen ? gold : undefined,
  });
  model.cone(0, 11, 0, 60, 60, 4, m.darkStone(roundBricks(60, 19, 15)));
  const sign = isOpen
    ? material('#FFB41E', { glow: 1 })
    : material('#D8CDB4', { pattern: mottled(9, 0.3, 0.6) });
  model.at({ y: 17, ry: 45 }, () => {
    for (const side of [-1, 1]) {
      model.at({ ry: side * 45 }, () => model.box(0, 0, 0, 14, 6, 62, sign, { round: 2 }));
    }
  });
  if (isOpen) return;
  addGrass(model, -68, 47, 0.9);
  addGrass(model, 75, 35, 0.8);
  addGrass(model, 38, 74, 0.7);
}

// ---------- main menu

/** The whole castle, for the main menu. */
function buildCastle(model) {
  const wall = m.paleStone(bricks(16, 11));
  const round = m.paleStone(roundBricks(24, 15, 11));
  const addTower = (x, z, radius, height, cloth) => {
    model.at({ x, z }, () => {
      model.cone(0, 0, 0, radius * 1.1, radius, height, round);
      model.cone(0, height - 4, 0, radius, radius * 1.22, 10, round);
      model.ring(0, height - 5, 0, radius * 1.02, 1.6, m.paleStone(null));
      around(model, 9, (index) => {
        const stone = m.blocks[index % 4];
        model.box(0, height + 12, radius * 1.22 - 4, 9, 12, 8, stone, { round: 1.6 });
      });
      addRoundRoof(model, { y: height + 8, radius: radius * 1.02, height: radius * 2.1 });
      addWindow(model, height * 0.7, radius * 1.03, 0.75);
      for (const turn of [-50, 50]) {
        model.at({ ry: turn }, () => addWindow(model, height * 0.8, radius * 1.02, 0.55));
      }
      if (cloth)
        model.at({ z: radius * 1.12 }, () => addBanner(model, height * 0.45, 0, 0.8, cloth));
    });
  };
  const addWall = (x, z, width, height, depth) => {
    model.box(x, height / 2, z, width, height, depth, wall);
    for (let left = -width / 2 + 7, index = 0; left < width / 2; left += 17, index++) {
      const stone = m.blocks[index % 4];
      model.box(x + left, height + 5, z + depth / 2 - 4, 10, 12, 8, stone, { round: 1.8 });
    }
    model.box(x, height - 3, z + depth / 2, width, 3, 4, m.paleStone(null), { round: 1 });
  };
  model.cone(0, -34, 0, 218, 176, 34, m.mossyRock, { rough: 16, roughSize: 26 });
  for (const [index, [x, z, size]] of [
    [-176, 74, 50],
    [-120, 108, 40],
    [96, 112, 42],
    [170, 80, 54],
  ].entries()) {
    addRock(model, {
      x,
      y: -26,
      z,
      width: size,
      height: size * 0.6,
      depth: size * 0.8,
      seed: 40 + index,
    });
  }
  addWall(0, -40, 150, 112, 90);
  for (const x of [-32, 34]) model.at({ x }, () => addWindow(model, 86, 6, 0.8));
  addTower(-62, -20, 24, 150, null);
  addTower(60, -30, 22, 172, null);
  addTower(4, -56, 30, 208, null);
  model.melt(0, () => {
    addWall(0, 58, 210, 62, 26);
    model.box(0, 14, 58, 34, 40, 60, m.void, { isCut: true });
    model.at({ y: 32, z: 58, rx: 90 }, () =>
      model.cone(0, -40, 0, 17, 17, 80, m.void, { isCut: true }),
    );
  });
  model.box(0, 24, 56, 36, 50, 6, m.darkWood);
  for (const y of [10, 26]) model.box(0, y, 60, 34, 3, 2, m.darkSteel, { round: 0.6 });
  model.at({ z: 71 }, () => addArch(model, 33, 30));
  for (const side of [-1, 1]) {
    addTorch(model, side * 72, 34, 76, 0.7);
    addTower(side * 34, 70, 17, 84, m.blue);
    addTower(side * 116, 56, 25, 98, m.red);
  }
  addIvy(model, [
    [-92, 10, 73, 8],
    [-88, 20, 72, 6],
    [90, 9, 73, 8],
    [84, 17, 72, 6],
  ]);
}

const CASTLE = {
  width: 460,
  height: 380,
  pixelWidth: 640,
  ground: [226, 270],
  pitch: 17,
  isDetailed: true,
  build: buildCastle,
};

const SCENERY = {
  tree: [200, 200, [98, 176], buildTree],
  pine: [160, 200, [78, 178], buildPine],
  bush: [120, 100, [58, 74], buildBush],
  rock: [120, 100, [56, 74], buildRock],
  cliff: [240, 200, [110, 150], buildCliff],
  mushrooms: [120, 100, [56, 74], buildMushrooms],
  flowers: [120, 90, [60, 60], buildFlowers],
  tuft: [96, 64, [46, 48], buildTuft],
  house: [200, 200, [98, 150], buildHouse],
  banner: [120, 150, [54, 128], buildBanner],
  fence: [150, 80, [72, 58], buildFence],
  cart: [180, 130, [92, 90], buildCart],
  cave: [260, 230, [130, 164], buildCave],
  gate: [260, 270, [128, 204], buildGate],
  pad: [220, 190, [110, 106], (model) => buildPad(model, false), 37],
  'pad-open': [220, 190, [110, 106], (model) => buildPad(model, true), 37],
};

module.exports = Object.entries(SCENERY).map(
  ([id, [width, height, ground, build, pitch = PITCH]]) => ({
    file: `scenery/${id}.png`,
    width,
    height,
    ground,
    pitch,
    isDetailed: true,
    build,
  }),
);
Object.assign(module.exports, { CASTLE });
