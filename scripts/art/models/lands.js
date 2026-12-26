/** Scenery of the Desert Kingdom, the Frozen Mountains and the Volcanic Fortress. */
const m = require('../materials');
const { createRandom } = require('../random');
const { material, patterns } = require('../sculpt');
const { addPebbles, addPine, addRock } = require('./nature');
const { around } = require('./parts');

const { bark, mottled } = patterns;
const FULL_TURN = Math.PI * 2;

const toTones = (colors, depth = 2) =>
  colors.map((color) => material(color, { pattern: mottled(8, 0.5, depth) }));

// ---------- Desert Kingdom

const sandTones = toTones(['#C98F55', '#B97C45', '#D9A468', '#C08650']);
const cactusSkin = material('#4F8743', { pattern: bark(4), tip: '#7DB055', tipAt: [0, 90] });
const palmTrunk = material('#A07443', { pattern: mottled(5, 0.6, 1.8) });
const palmLeaf = m.leaves('#3D7A2C', '#93BE48', [-4, 6]);
const dryTwig = material('#A9834C', { pattern: mottled(4, 0.5, 0.8) });
const dryGrass = material('#B4944C', {
  pattern: mottled(4, 0.5, 0.6),
  tip: '#E3CB7C',
  tipAt: [0, 16],
});
const tentCloth = material('#C2473A', { pattern: mottled(9, 0.3, 0.8) });
const tentStripe = material('#EBD9AE', { pattern: mottled(9, 0.3, 0.8) });
const petal = material('#E0567A', { shine: 0.3 });

function addDryGrass(model, x, z, size = 1) {
  model.at({ x, z, s: size }, () => {
    for (const [offset, lean, height] of [
      [-6, 34, 13],
      [-3, 14, 19],
      [1, -4, 22],
      [4, -20, 17],
      [7, -38, 12],
    ]) {
      model.at({ x: offset, rz: lean }, () =>
        model.cone(0, 0, 0, 1.9, 0, height, dryGrass, { round: 0.3 }),
      );
    }
  });
}

function addCactusArm(model, side, y, reach, height) {
  model.melt(4, () => {
    model.rod([0, y, 0], [side * reach, y + 6, 4], 8.5, cactusSkin);
    model.rod([side * reach, y + 6, 4], [side * reach, y + height, 4], 8, cactusSkin, { end: 7 });
  });
}

function buildCactus(model) {
  const random = createRandom(17);
  model.rod([0, 0, 0], [0, 92, 0], 13, cactusSkin, { end: 11 });
  addCactusArm(model, -1, 38, 29, 34);
  addCactusArm(model, 1, 50, 27, 28);
  for (let spine = 0; spine < 46; spine++) {
    const angle = (random() - 0.5) * 2.6;
    const y = 10 + random() * 84;
    const [dx, dz] = [Math.sin(angle), Math.cos(angle)];
    model.rod([dx * 12, y, dz * 12], [dx * 17, y + 1.5, dz * 17], 0.8, m.bone, { end: 0.2 });
  }
  for (const [x, y, z] of [
    [0, 104, 3],
    [-29, 80, 6],
  ]) {
    model.at({ x, y, z, rx: 24 }, () => {
      around(model, 5, () => model.ball(0, 0, 4, [3.2, 2, 4.2], petal));
      model.ball(0, 1.6, 0, 2.4, m.gold);
    });
  }
  addPebbles(
    model,
    [
      [-18, 14, 10],
      [17, 18, 8],
    ],
    sandTones,
  );
}

/** One bending leaf with blades on both sides. */
function addFrond(model, length, lift) {
  const at = (share) => [0, lift * share - length * 0.62 * share * share, length * share * 0.94];
  const steps = 7;
  for (let step = 0; step < steps; step++) {
    const [start, end] = [at(step / steps), at((step + 1) / steps)];
    model.rod(start, end, 2.2 - step * 0.22, palmLeaf);
    const size = Math.sin(((step + 1.2) / (steps + 1.4)) * Math.PI);
    for (const side of [-1, 1]) {
      const [x, y, z] = end;
      model.rod([x, y, z - 3], [side * (6 + 15 * size), y - 7 * size - 2, z + 7], 3.6, palmLeaf, {
        end: 0.5,
      });
    }
  }
}

function buildPalm(model) {
  const random = createRandom(23);
  const bend = (share) => [16 * share * share - 5, 104 * share, 0];
  const rings = 11;
  for (let ring = 0; ring < rings; ring++) {
    const [start, end] = [bend(ring / rings), bend((ring + 1) / rings)];
    model.rod(start, end, 7.2 - ring * 0.2, palmTrunk, { end: 8.6 - ring * 0.22, rough: 0.8 });
  }
  const [topX, topY] = bend(1);
  model.at({ x: topX, y: topY }, () => {
    around(model, 10, () => addFrond(model, 54 + random() * 9, 22 + random() * 16), 0.3);
    model.ball(0, 3, 0, 8, palmLeaf);
    for (const [x, z] of [
      [-7, 7],
      [6, 9],
      [0, 12],
    ]) {
      model.ball(x, -7, z, 5.6, m.wood);
    }
  });
  addDryGrass(model, -14, 11, 0.8);
  addDryGrass(model, 12, 14, 0.65);
}

function buildSandstone(model) {
  // Worn layers of stone, each a little narrower than the one below.
  const layers = [
    [-26, -8, 66, 44, 26, 0],
    [-28, -10, 56, 40, 24, 24],
    [-24, -10, 50, 34, 22, 46],
    [-27, -12, 38, 28, 20, 66],
    [38, 0, 50, 38, 24, 0],
    [36, -2, 40, 32, 22, 22],
    [40, -3, 28, 24, 16, 42],
    [2, 32, 46, 30, 20, 0],
  ];
  layers.forEach(([x, z, halfWidth, halfDepth, height, y], index) =>
    addRock(model, {
      x,
      y: y - 4,
      z,
      width: halfWidth * 1.7,
      height: height * 1.35,
      depth: halfDepth * 1.7,
      seed: 140 + index,
      tones: [sandTones[index % 4], sandTones[(index + 1) % 4]],
      cover: null,
    }),
  );
  addPebbles(
    model,
    [
      [-68, 34, 12],
      [36, 46, 11],
      [72, 30, 9],
    ],
    sandTones,
  );
  addDryGrass(model, -46, 40, 0.9);
  addDryGrass(model, 62, 38, 0.8);
}

function buildDesertRock(model) {
  const look = { tones: sandTones, cover: null };
  addRock(model, { x: -8, width: 69, height: 41, depth: 56, seed: 4, ...look });
  addRock(model, { x: 28, z: 14, width: 44, height: 23, depth: 36, seed: 9, ...look });
  addPebbles(model, [[-30, 26, 9]], sandTones);
}

function buildDryBush(model) {
  const random = createRandom(29);
  for (let twig = 0; twig < 34; twig++) {
    const angle = twig * 2.4;
    const lean = 0.25 + random() * 0.95;
    const length = 27 + random() * 13;
    const tip = [
      Math.sin(angle) * Math.sin(lean) * length,
      Math.cos(lean) * length + 3,
      Math.cos(angle) * Math.sin(lean) * length,
    ];
    const middle = [tip[0] * 0.45, tip[1] * 0.58, tip[2] * 0.45];
    model.rod([0, 1, 0], middle, 2, dryTwig, { end: 1.4 });
    model.rod(middle, tip, 1.4, dryTwig, { end: 0.5 });
    const side = [middle[0] + (random() - 0.5) * 20, tip[1] * 0.9, middle[2] + random() * 9];
    model.rod(middle, side, 1.2, dryGrass, { end: 0.4 });
  }
}

function buildDryGrass(model) {
  addDryGrass(model, -10, 2, 1.1);
  addDryGrass(model, 9, 5, 0.9);
  addDryGrass(model, 0, 12, 0.7);
}

/** The ribs and the horned skull of a beast, half buried. */
function buildBones(model) {
  for (let rib = 0; rib < 5; rib++) {
    const z = -2 + (rib % 2) * 2;
    const x = -38 + rib * 13;
    const size = 1 - Math.abs(rib - 2) * 0.13;
    for (const side of [-1, 1]) {
      const base = [x, 2, z + side * 17 * size];
      const elbow = [x + 3, 21 * size, z + side * 20 * size];
      model.melt(2, () => {
        model.rod(base, elbow, 2.8, m.bone);
        model.rod(elbow, [x + 8, 33 * size, z + side * 5], 2.6, m.bone, { end: 1.2 });
      });
    }
  }
  model.at({ x: 38, y: 9, z: 12, ry: 24, rz: -8 }, () => {
    model.melt(4, () => {
      model.ball(0, 5, 0, [14, 12, 13], m.bone);
      model.ball(4, -1, 12, [9, 7, 12], m.bone);
    });
    for (const side of [-1, 1]) {
      model.ball(side * 6 + 2, 6, 11, [3.6, 4.2, 4], m.void);
      model.rod([side * 11, 11, -2], [side * 24, 17, -1], 4, m.bone, { end: 2.8 });
      model.rod([side * 24, 17, -1], [side * 27, 29, 3], 2.8, m.bone, { end: 0.4 });
    }
  });
}

function buildTent(model) {
  const [radius, height] = [54, 72];
  model.cone(0, 0, 0, radius, 4, height, tentCloth, { sides: 8, round: 1.5 });
  around(
    model,
    8,
    () => model.rod([0, 1, radius - 2], [0, height, 4], 3.4, tentStripe, { end: 2 }),
    0.5,
  );
  model.at({ z: radius * 0.97, rx: -32.5 }, () => {
    model.box(0, 18, 0, 22, 38, 7, m.void);
    for (const side of [-1, 1]) {
      model.rod([side * 14, 0, 2], [side * 3, 42, 2], 3.6, tentStripe, { end: 2.4 });
    }
  });
  model.rod([0, height - 8, 0], [0, height + 22, 0], 2.4, m.beam);
  model.ball(0, height + 23, 0, 3.4, m.gold);
  model.at({ x: 11, y: height + 14, rz: -6 }, () =>
    model.box(0, 0, 0, 21, 10, 1.6, tentCloth, { round: 0.6 }),
  );
  for (const side of [-1, 1]) {
    model.rod([side * 40, 22, 24], [side * 68, 0, 36], 1.1, m.rope);
    model.rod([side * 68, 0, 36], [side * 70, 7, 37], 2, m.beam);
  }
  model.at({ x: 50, z: 46 }, () => {
    model.ball(0, 9, 0, [9, 10, 9], material('#B4663A', { pattern: mottled(6, 0.4, 0.6) }));
    model.ring(0, 18, 0, 5, 1.7, m.bronze);
  });
}

// ---------- Frozen Mountains

const coldTones = toTones(['#7F8C9B', '#6F7C8C', '#8F9CAA', '#768393']);
const snow = material('#EAF4FB', { pattern: mottled(8, 0.12, 0.8), shine: 0.35 });
const SNOW_CAP = {
  surface: snow,
  thickness: 8,
  spots: [
    [-0.1, -0.02, 0.36],
    [0.16, 0.06, 0.28],
    [-0.02, 0.2, 0.24],
  ],
};
const SNOWY_PINE = {
  needles: [
    ['#1D4644', '#A9C9D6'],
    ['#27574F', '#F1F8FC'],
  ],
  tipStart: 0.2,
};
const clearIce = material('#3E9BDD', {
  shine: 0.9,
  gloss: 50,
  glow: 0.25,
  tip: '#D8F4FF',
  tipAt: [0, 52],
});

function addSnowMound(model, x, z, width) {
  model.ball(x, 0, z, [width, width * 0.3, width * 0.62], snow, { rough: 2, roughSize: 9 });
}

function buildSnowPine(model) {
  model.at({ s: 1.05 }, () => addPine(model, createRandom(37), SNOWY_PINE));
  addSnowMound(model, 0, 6, 25);
}

function buildSnowRock(model) {
  const look = { tones: coldTones, cover: SNOW_CAP };
  addRock(model, { x: -8, width: 69, height: 39, depth: 56, seed: 4, ...look });
  addRock(model, { x: 28, z: 14, width: 44, height: 22, depth: 36, seed: 9, ...look });
  addSnowMound(model, -26, 24, 17);
}

function buildSnowCliff(model) {
  const look = { tones: coldTones, cover: SNOW_CAP };
  addRock(model, { x: -32, z: -10, width: 102, height: 92, depth: 78, seed: 14, ...look });
  addRock(model, { x: 36, z: -8, width: 88, height: 62, depth: 70, seed: 27, ...look });
  addRock(model, { x: -6, z: 34, width: 78, height: 43, depth: 54, seed: 33, ...look });
  addRock(model, { x: 64, z: 26, width: 46, height: 27, depth: 38, seed: 45, ...look });
  addSnowMound(model, -58, 34, 26);
  addSnowMound(model, 34, 48, 22);
}

function buildIceSpikes(model) {
  for (const [x, z, height, radius, lean, tilt] of [
    [0, -6, 66, 13, 3, -4],
    [-19, 0, 47, 11, 17, 2],
    [18, 2, 43, 10, -19, 3],
    [-8, 14, 32, 9, 9, 13],
    [10, 16, 25, 8, -12, 15],
    [-31, 9, 23, 7, 27, 6],
    [30, 12, 20, 7, -30, 8],
  ]) {
    model.at({ x, z, rz: lean, rx: tilt, ry: x * 3 }, () => {
      model.cone(0, -4, 0, radius, radius * 0.72, height * 0.7, clearIce, { sides: 6, round: 0.5 });
      model.cone(0, height * 0.7 - 4.4, 0, radius * 0.72, 0, height * 0.36, clearIce, {
        sides: 6,
        round: 0.4,
      });
    });
  }
  addSnowMound(model, -13, 14, 24);
  addSnowMound(model, 16, 16, 20);
}

// ---------- Volcanic Fortress

const lavaTones = toTones(['#4A4046', '#3C343A', '#574B50', '#433A40'], 2.4);
const lava = material('#FF7A1E', { glow: 1.5 });
const burntBark = material('#3B3030', { pattern: bark(5) });
const ash = material('#6A5F62', { pattern: mottled(7, 0.35, 0.9), shine: 0 });
const ASH_COVER = {
  surface: ash,
  thickness: 3,
  spots: [
    [-0.1, 0.02, 0.24],
    [0.12, 0.08, 0.16],
  ],
};

/** A glowing crack that runs down the front of a rock. */
function addLavaVein(model, points, thickness) {
  for (let index = 1; index < points.length; index++) {
    const end = thickness * (1 - index / (points.length + 1));
    model.rod(points[index - 1], points[index], thickness, lava, { end, rough: 1, roughSize: 5 });
  }
}

function buildLavaRock(model) {
  const look = { tones: lavaTones };
  addRock(model, { x: -8, width: 69, height: 41, depth: 56, seed: 4, cover: ASH_COVER, ...look });
  addRock(model, { x: 28, z: 14, width: 44, height: 23, depth: 36, seed: 9, cover: null, ...look });
  addPebbles(model, [[-30, 26, 9]], lavaTones);
  model.ball(12, 2, 25, [11, 2.6, 5], lava, { rough: 2, roughSize: 5 });
}

function buildLavaCliff(model) {
  const look = { tones: lavaTones, cover: ASH_COVER };
  addRock(model, { x: -32, z: -10, width: 102, height: 96, depth: 78, seed: 14, ...look });
  addRock(model, { x: 36, z: -8, width: 88, height: 64, depth: 70, seed: 27, ...look });
  addRock(model, { x: -6, z: 34, width: 78, height: 43, depth: 54, seed: 33, ...look });
  addRock(model, { x: 64, z: 26, width: 46, height: 27, depth: 38, seed: 45, ...look });
  addLavaVein(
    model,
    [
      [8, 58, 8],
      [5, 44, 21],
      [14, 30, 33],
      [35, 14, 42],
      [38, 2, 50],
    ],
    4.6,
  );
  model.ball(40, 1, 54, [20, 3, 9], lava, { rough: 3, roughSize: 7 });
  addPebbles(
    model,
    [
      [-62, 36, 14],
      [-38, 50, 9],
    ],
    lavaTones,
  );
}

function buildBurntTree(model) {
  model.melt(4, () => {
    model.rod([0, 0, 0], [5, 52, 0], 11, burntBark, { end: 7.5, rough: 2 });
    model.rod([5, 50, 0], [-3, 92, 2], 7.5, burntBark, { end: 3.6, rough: 1.4 });
    for (const [angle, reach] of [
      [0.5, 21],
      [1.9, 17],
      [3.4, 18],
      [5.2, 21],
    ]) {
      model.rod([0, 8, 0], [Math.sin(angle) * reach, 0, Math.cos(angle) * reach], 6, burntBark, {
        end: 1.6,
      });
    }
  });
  for (const [from, elbow, tip] of [
    [
      [4, 46, 0],
      [-24, 66, 8],
      [-34, 94, 6],
    ],
    [
      [4, 54, 0],
      [31, 74, 6],
      [39, 104, 2],
    ],
    [
      [0, 74, 1],
      [-14, 98, 4],
      [-10, 120, 2],
    ],
    [
      [-2, 86, 2],
      [11, 108, 0],
      [18, 128, 0],
    ],
    [
      [-22, 65, 8],
      [-42, 72, 12],
      [-52, 84, 12],
    ],
    [
      [29, 73, 6],
      [47, 78, 12],
      [58, 92, 10],
    ],
  ]) {
    model.rod(from, elbow, 4.6, burntBark, { end: 3, rough: 1 });
    model.rod(elbow, tip, 3, burntBark, { end: 0.6, rough: 0.8 });
  }
  // The wood still glows inside.
  addLavaVein(
    model,
    [
      [2, 14, 10.4],
      [5, 25, 9.8],
      [2, 36, 9.2],
    ],
    1.9,
  );
  model.ball(0, 0, 8, [25, 4, 16], ash, { rough: 2, roughSize: 6 });
}

/** A small crater full of lava. */
function buildEmberVent(model) {
  const stones = 11;
  for (let stone = 0; stone < stones; stone++) {
    const angle = (stone / stones) * FULL_TURN;
    addRock(model, {
      x: Math.sin(angle) * 34,
      z: Math.cos(angle) * 25,
      width: 23,
      height: 13 + (stone % 3) * 4,
      depth: 20,
      seed: 200 + stone,
      tones: lavaTones,
      cover: null,
    });
  }
  model.ball(0, 3, 0, [31, 6, 22], lava, { rough: 2.4, roughSize: 9 });
  for (const [x, z, size] of [
    [-10, 5, 5],
    [11, -4, 6.5],
    [6, 10, 3.6],
  ]) {
    model.ball(x, 9, z, size, m.ember);
  }
}

/** Width, height, the point on the ground, and the builder. */
module.exports = {
  cactus: [140, 160, [68, 136], buildCactus],
  palm: [190, 200, [92, 176], buildPalm],
  sandstone: [240, 200, [110, 150], buildSandstone],
  'desert-rock': [120, 100, [56, 74], buildDesertRock],
  'dry-bush': [120, 100, [58, 74], buildDryBush],
  'dry-grass': [96, 64, [46, 48], buildDryGrass],
  bones: [150, 90, [70, 62], buildBones],
  tent: [200, 170, [98, 118], buildTent],
  'snow-pine': [160, 200, [78, 178], buildSnowPine],
  'snow-rock': [120, 100, [56, 74], buildSnowRock],
  'snow-cliff': [240, 200, [110, 150], buildSnowCliff],
  'ice-spikes': [120, 110, [58, 84], buildIceSpikes],
  'burnt-tree': [180, 190, [86, 166], buildBurntTree],
  'lava-rock': [120, 100, [56, 74], buildLavaRock],
  'lava-cliff': [240, 200, [110, 150], buildLavaCliff],
  'ember-vent': [130, 90, [62, 52], buildEmberVent],
};
