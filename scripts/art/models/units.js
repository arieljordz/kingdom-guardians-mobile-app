const m = require('../materials');
const { material, patterns } = require('../sculpt');
const { addAldricHead, buildPortrait } = require('./aldric');
const { FULL_TURN, getBob, getStep, moveFoot, sway, swingArm, turnAround } = require('./walk');

/** Units look right and towards the player. Their feet are at y = 180 of a 200 x 200 grid. */
const UNIT = { width: 200, height: 200, ground: [100, 180], pitch: 22, isDetailed: true };
const TURN = 38;

const { mottled } = patterns;
const hide = (color, tip) =>
  material(color, {
    pattern: mottled(7, 0.45, 1.1),
    shine: 0.25,
    gloss: 12,
    tip,
    tipAt: [-14, 16],
  });

const goblinSkin = hide('#5E9A2C', '#86BE3E');
const goblinShade = hide('#3F6E20', '#4F8428');
const earPink = material('#A8654A', { shine: 0.1 });
const orcSkin = hide('#5F7D2B', '#8AA541');
const orcShade = hide('#42591D', '#566F26');
const trollSkin = hide('#4F7299', '#8FB0CC');
const trollShade = hide('#36516F', '#466586');
const trollBelly = hide('#6F8CA6', '#A3BACA');
const demonSkin = hide('#7A35A8', '#B067D8');
const demonShade = hide('#4F1F73', '#692C93');
const yellowEye = material('#FFC81E', { glow: 0.7 });
const redEye = material('#FF5A2A', { glow: 1.5 });
const greenEye = material('#B8FF4A', { glow: 1.6 });
const oldBone = material('#CBBB94', { pattern: mottled(6, 0.6, 1), shine: 0.2 });
const linen = material('#C9B68E', { pattern: mottled(3, 0.4, 1) });

/** How far each enemy steps and how much its body moves. */
const GAITS = {
  goblin: { length: 20, height: 15, bob: 6, twist: 13, roll: 7 },
  skeleton: { length: 19, height: 14, bob: 5, twist: 14, roll: 6 },
  orc: { length: 19, height: 13, bob: 5, twist: 10, roll: 7 },
  troll: { length: 19, height: 14, bob: 5, twist: 9, roll: 8 },
  'forest-guardian': { length: 17, height: 15, bob: 5, twist: 7, roll: 6 },
  'sir-aldric': { length: 20, height: 14, bob: 5, twist: 11, roll: 5 },
};

/** Draws a part around `from`, moved to `to` and scaled, so proportions can change. */
function refit(model, from, to, scale, draw) {
  model.at({ y: to - from * scale, s: scale }, draw);
}

/** Two eyes under heavy lids, `apart` from the middle of a head. */
function addEyes(model, { y, z, apart, radius, surface, lid }) {
  for (const side of [-1, 1]) {
    model.ball(side * apart, y, z, radius, surface);
    model.ball(side * apart * 0.94, y - radius * 0.05, z + radius * 0.74, radius * 0.4, m.black);
    model.ball(side * apart * 0.94 - 1, y + radius * 0.2, z + radius * 1.1, radius * 0.13, m.bone);
    // The lid slopes towards the nose, which looks angry.
    model.at({ x: side * apart, y: y + radius * 0.8, z: z + radius * 0.1, rz: side * 20 }, () =>
      model.ball(0, 0, 0, [radius * 1.14, radius * 0.62, radius * 1.06], lid),
    );
  }
}

/** A fist around a handle, with knuckles and a thumb. */
function addFist(model, [x, y, z], radius, surface) {
  model.melt(1.2, () => {
    model.ball(x, y, z, radius, surface);
    for (const finger of [-1.5, -0.5, 0.5, 1.5]) {
      model.ball(x, y + finger * radius * 0.46, z + radius * 0.75, radius * 0.38, surface);
    }
    model.ball(x - radius * 0.6, y + radius * 0.5, z + radius * 0.6, radius * 0.34, surface);
  });
}

/** Cloth strips around an arm or leg. */
function addWraps(model, from, to, radius, count, surface) {
  for (let wrap = 0; wrap < count; wrap++) {
    const share = (wrap + 0.5) / count;
    const start = from.map((value, axis) => value + (to[axis] - value) * (share - 0.32 / count));
    const end = from.map((value, axis) => value + (to[axis] - value) * (share + 0.32 / count));
    model.rod(start, end, radius, surface);
  }
}

function addBoot(model, x, z, radius, boot, sole = m.darkWood) {
  model.box(x, 7, z + radius * 0.55, radius * 2.1, 11, radius * 3, boot, { round: 5 });
  model.box(x, 1.8, z + radius * 0.6, radius * 2.3, 3.6, radius * 3.2, sole, { round: 1.6 });
  model.ring(x, 14, z * 0.8, radius * 1.02, radius * 0.24, boot);
  model.box(x, 11, z + radius * 0.9, radius * 2.24, 2.4, radius * 0.7, sole, { round: 0.8 });
}

function addLegs(model, { hip, apart, radius, surface, boot, walk, gait }) {
  for (const side of [-1, 1]) {
    const step = getStep(walk, side, gait);
    const knee = [
      side * (apart + 2),
      hip * 0.55 + step.lift * 0.6,
      step.z * 0.4 + 4 + step.lift * 0.5,
    ];
    model.melt(3, () => {
      model.rod([side * apart, hip + getBob(walk, gait.bob), 0], knee, radius, surface, {
        end: radius * 0.86,
      });
      model.rod(knee, [side * (apart + 2), 9 + step.lift, step.z], radius * 0.88, surface, {
        end: radius * 0.72,
      });
    });
    moveFoot(model, step, () => addBoot(model, side * (apart + 2), step.z, radius, boot));
  }
}

/** Bare feet with toes and claws. */
function addBareFoot(model, x, z, radius, surface) {
  model.melt(3, () => {
    model.box(x, 6, z + radius * 0.3, radius * 2, 11, radius * 2.6, surface, { round: 5 });
    for (const toe of [-1, 0, 1]) {
      model.ball(x + toe * radius * 0.66, 5, z + radius * 1.6, radius * 0.4, surface);
    }
  });
  for (const toe of [-1, 0, 1]) {
    model.rod(
      [x + toe * radius * 0.66, 5, z + radius * 1.8],
      [x + toe * radius * 0.68, 2, z + radius * 2.2],
      radius * 0.17,
      m.bone,
      { end: 0.5 },
    );
  }
}

function addBelt(model, y, radius, depth = radius) {
  const squash = { warp: (x, py, z) => [x, py, (z * radius) / depth], stretch: radius / depth };
  for (const lift of [-1.7, 1.7]) model.ring(0, y + lift, 0, radius, 2.2, m.darkWood, squash);
  model.at({ y, z: depth + 1.5 }, () => {
    model.melt(0, () => {
      model.box(0, 0, 0, 11, 10, 3.4, m.bronze, { round: 1.4 });
      model.box(0, 0, 0, 6, 5, 12, m.void, { isCut: true, round: 0.6 });
    });
    model.box(1, 0, 1, 7, 1.6, 2, m.bronze, { round: 0.5 });
  });
}

function addPouch(model, x, y, z, size = 1) {
  model.at({ x, y, z, s: size }, () => {
    model.box(0, 0, 0, 10, 10, 7, m.leather, { round: 3 });
    model.box(0, 3, 1, 11, 5, 7, m.darkWood, { round: 2 });
    model.ball(0, 1, 5, 1.4, m.bronze);
  });
}

/** Torn strips of cloth or leather that hang from a belt. */
function addTatters(model, y, radius, length, surface, count = 9) {
  for (let strip = 0; strip < count; strip++) {
    const angle = (strip / count) * 360;
    const drop = length * (0.78 + ((strip * 7) % 5) * 0.08);
    model.at({ y, ry: angle }, () =>
      model.at({ z: radius, rx: -8 }, () => {
        const width = ((Math.PI * 2 * radius) / count) * 0.98;
        model.box(0, -drop / 2, 0, width, drop, 3, surface, { round: 1.2 });
      }),
    );
  }
}

/** A round shield whose front faces z. */
function addRoundShield(model, x, y, z, radius) {
  model.at({ x, y, z, rx: 90 }, () => {
    model.cone(0, 0, 0, radius, radius * 0.94, 5, m.plank, { round: 1.6 });
    model.ring(0, 3.4, 0, radius * 0.97, 2.7, m.darkSteel);
    for (let nail = 0; nail < 10; nail++) {
      const angle = (nail / 10) * Math.PI * 2;
      model.ball(Math.sin(angle) * radius * 0.97, 6, Math.cos(angle) * radius * 0.97, 1.3, m.steel);
    }
    model.box(0, 5, 0, 4.4, 2, radius * 1.86, m.darkSteel, { round: 0.8 });
    model.box(0, 5, 0, radius * 1.86, 2, 4.4, m.darkSteel, { round: 0.8 });
    model.cone(0, 4, 0, radius * 0.36, radius * 0.3, 3, m.darkSteel);
    model.ball(0, 6, 0, [radius * 0.25, 5, radius * 0.25], m.steel);
    // Cuts from earlier fights.
    model.at({ x: radius * 0.45, y: 5.3, z: -radius * 0.45, ry: 30 }, () =>
      model.box(0, 0, 0, 1.2, 1, 11, m.darkWood, { round: 0.3 }),
    );
    model.at({ x: -radius * 0.5, y: 5.3, z: radius * 0.4, ry: 62 }, () =>
      model.box(0, 0, 0, 1.2, 1, 8, m.darkWood, { round: 0.3 }),
    );
  });
}

/** A short sword with a worn, slightly notched blade. */
function addCrudeSword(model, length) {
  model.rod([0, -8, 0], [0, 9, 0], 2.8, m.darkWood);
  addWraps(model, [0, -7, 0], [0, 8, 0], 3.3, 4, m.leather);
  model.ball(0, -10, 0, 3.6, m.bronze);
  model.box(0, 11, 0, 18, 4, 6, m.bronze, { round: 1.6 });
  model.melt(0, () => {
    model.box(0, 12 + length / 2, 0, 9, length, 3, m.steel, { round: 1.2 });
    model.at({ x: 4.6, y: 14 + length, rz: 38 }, () =>
      model.box(6, 0, 0, 14, 22, 12, m.steel, { isCut: true }),
    );
    model.at({ x: -5, y: 12 + length * 0.45, rz: 45 }, () =>
      model.box(0, 0, 0, 3.6, 3.6, 12, m.steel, { isCut: true, round: 0.3 }),
    );
  });
  model.box(0, 10 + length * 0.42, 0, 2, length * 0.7, 3.8, m.darkSteel, { round: 0.6 });
}

function buildGoblin(model, walk) {
  const gait = GAITS.goblin;
  model.at({ ry: TURN, s: 1.12 }, () => {
    model.at({ s: 1.08 }, () => {
      addLegs(model, {
        hip: 34,
        apart: 10,
        radius: 7.6,
        surface: goblinSkin,
        boot: m.leather,
        walk,
        gait,
      });
      for (const side of [-1, 1]) {
        const { z, lift } = getStep(walk, side, gait);
        const knee = [side * 12, 22 + lift * 0.7, 4 + (z - side * 7) * 0.45 + lift * 0.4];
        addWraps(model, knee, [side * 12, 12 + lift, z - side], 7.2, 3, linen);
      }
      sway(model, walk, gait, () => {
        model.melt(5, () => {
          model.ball(0, 50, 0, [18, 18, 14], m.leather);
          model.ball(0, 40, 1, [18, 11, 15], m.leather);
        });
        addTatters(model, 37, 17, 16, m.cloth);
        addBelt(model, 38, 17.6, 16);
        addPouch(model, -14, 33, 13, 0.9);
        // A patched vest: seam, studs and a strap.
        model.box(0, 54, 13.4, 1.4, 22, 2, m.darkWood, { round: 0.5 });
        for (const side of [-1, 1]) {
          for (const y of [47, 54, 61])
            model.ball(side * 5, y, 13.6 - (y - 47) * 0.12, 1.4, m.bronze);
        }
        model.at({ x: 21, y: 61, rz: -20 }, () => {
          model.ball(0, 0, 0, [11, 8, 12], m.darkSteel);
          model.ball(1, -4, 0, [12, 6, 13], m.darkSteel);
          model.cone(3, 6, 0, 3.2, 0, 10, m.bone, { round: 0 });
        });
        swingArm(model, walk, -1, [-18, 60, 0], 14, () => {
          model.melt(2, () => {
            model.rod([-18, 60, 0], [-26, 50, 6], 6, goblinSkin, { end: 5 });
            model.rod([-26, 50, 6], [-28, 42, 16], 5, goblinSkin);
          });
          addRoundShield(model, -29, 43, 21, 19.5);
        });
        swingArm(model, walk, 1, [20, 58, 2], 20, () => {
          model.melt(2, () => {
            model.rod([20, 58, 2], [28, 48, 8], 6, goblinSkin, { end: 5 });
            model.rod([28, 48, 8], [30, 42, 18], 5, goblinSkin);
          });
          addWraps(model, [28, 48, 9], [30, 43, 17], 5.8, 2, linen);
          addFist(model, [30, 42, 20], 5.6, goblinSkin);
          model.at({ x: 30, y: 42, z: 22, rx: 38, rz: -14 }, () => addCrudeSword(model, 34));
        });
      });
    });
    sway(model, walk, { bob: gait.bob, roll: 2 }, () => {
      refit(model, 72, 74, 0.93, () => {
        model.melt(5, () => {
          model.ball(0, 91, 0, [27, 24, 24], goblinSkin);
          model.ball(0, 77, 11, [17, 10, 14], goblinSkin);
          for (const side of [-1, 1]) {
            model.ball(side * 14, 82, 15, [9, 7, 8], goblinSkin);
            model.rod([side * 22, 91, 0], [side * 56, 106, -8], 9.6, goblinSkin, { end: 1.2 });
          }
        });
        // A long hooked nose.
        model.melt(3, () => {
          model.rod([0, 93, 23], [0, 86, 35], 4.4, goblinSkin, { end: 5 });
          model.rod([0, 86, 35], [0, 79, 37], 4.6, goblinSkin, { end: 2.4 });
          for (const side of [-1, 1]) model.ball(side * 4.4, 84, 31, 3.4, goblinSkin);
        });
        model.ball(7, 97, 25.4, 1.8, goblinShade);
        for (const side of [-1, 1]) {
          model.rod([side * 27, 93, 6], [side * 47, 102.4, -1], 4.6, earPink, { end: 1 });
          model.ring(side * 42, 96, -4, 4, 1.1, m.gold);
        }
        addEyes(model, {
          y: 92,
          z: 20,
          apart: 11,
          radius: 7.4,
          surface: yellowEye,
          lid: goblinShade,
        });
        // A crooked grin.
        model.at({ y: 73, z: 21, rx: -8 }, () => {
          model.ball(0, 0, 0, [13, 3.4, 5], m.void);
          for (const [x, up] of [
            [-9, 1],
            [-4, 0],
            [2, 1],
            [8, 0],
          ]) {
            model.at({ x, y: up ? -3 : 3, z: 4, rx: up ? 0 : 180 }, () =>
              model.cone(0, 0, 0, 2, 0, 6.6, m.bone, { round: 0 }),
            );
          }
        });
        // A stitched cap with an iron band.
        model.at({ y: 101, rx: -8 }, () => {
          model.ball(0, 6, -1, [25, 16, 24], m.leather);
          model.ring(0, 6, 0, 25, 2.8, m.darkSteel);
          model.at({ y: 6, rx: 90 }, () =>
            model.ring(0, 0, 0, 16.4, 1.3, m.darkWood, {
              warp: (x, y, z) => [x * 0.65, y, z],
              stretch: 1,
              warpReach: 10,
            }),
          );
          for (const x of [-18, -9, 0, 9, 18]) {
            model.ball(x, 6, Math.sqrt(27.6 ** 2 - x * x), 1.7, m.bronze);
          }
        });
      });
    });
  });
}

function addSkull(model) {
  model.melt(3, () => {
    model.ball(0, 100, -1, [26, 23, 25], m.bone);
    for (const side of [-1, 1]) model.ball(side * 15, 88, 14, [7, 5, 8], m.bone);
    model.box(0, 84, 13, 22, 12, 18, m.bone, { round: 6 });
    for (const side of [-1, 1]) {
      model.ball(side * 10.5, 96, 23, [8, 8.4, 9], m.void, { isCut: true });
    }
    model.cone(0, 84.5, 25, 3.8, 0, 9, m.void, { isCut: true, round: 0 });
  });
  model.melt(2, () => {
    model.box(0, 73.5, 12, 19, 7, 17, m.bone, { round: 3.4 });
    for (const side of [-1, 1]) {
      model.rod([side * 9, 74, 8], [side * 13, 84, 2], 3, m.bone);
    }
  });
  model.box(0, 78, 13, 17, 5, 15, m.void, { round: 2 });
  for (const x of [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]) {
    const z = 21.6 - x * x * 0.03;
    model.box(x, 79.4, z, 2.5, 4.4, 2.6, m.bone, { round: 0.8 });
    if (x !== 1.5) model.box(x, 76, z - 0.6, 2.4, 3.4, 2.4, oldBone, { round: 0.8 });
  }
  for (const side of [-1, 1]) {
    model.ball(side * 10.5, 96, 18, [7.6, 8, 5], m.void);
    model.ball(side * 10.5, 95.6, 23, 3, redEye);
    model.at({ x: side * 10.5, y: 103.6, z: 22, rz: side * 16 }, () =>
      model.ball(0, 0, 0, [9.4, 2.6, 4], m.bone),
    );
  }
  // A crack across the forehead.
  for (const [from, to] of [
    [
      [7, 121, 11],
      [10, 115, 17],
    ],
    [
      [10, 115, 17],
      [6, 111, 21],
    ],
    [
      [6, 111, 21],
      [9, 107, 22.4],
    ],
    [
      [10, 115, 17],
      [15, 113, 15.6],
    ],
  ]) {
    model.rod(from, to, 0.8, m.void);
  }
}

function buildSkeleton(model, walk) {
  const gait = GAITS.skeleton;
  model.at({ ry: TURN, s: 1.12 }, () => {
    model.at({ s: 1.07 }, () => {
      for (const side of [-1, 1]) {
        const step = getStep(walk, side, gait);
        const { z, lift } = step;
        const foot = z + side;
        const knee = [side * 10, 22 + lift * 0.6, z * 0.5 + side * 0.5 + 3 + lift * 0.6];
        model.rod([side * 9, 38 + getBob(walk, gait.bob), 0], knee, 3.6, m.bone);
        model.rod(knee, [side * 11, 6 + lift, foot], 3.4, m.bone);
        model.rod(
          [side * 12.6, knee[1] - 2, knee[2] - 2],
          [side * 13, 7 + lift, foot - 2],
          1.8,
          oldBone,
        );
        model.ball(...knee, 5, m.bone);
        model.ball(side * 9, 37 + getBob(walk, gait.bob), 0, 4.6, m.bone);
        moveFoot(model, step, () => {
          model.ball(side * 11, 5, foot, 4, m.bone);
          for (const toe of [-1, 0, 1]) {
            model.rod([side * 11, 4, foot + 2], [side * 11 + toe * 4, 2.4, foot + 14], 2, m.bone, {
              end: 1.5,
            });
          }
        });
      }
      sway(model, walk, gait, () => {
        model.melt(3, () => {
          for (const side of [-1, 1]) model.ball(side * 8, 40, 0, [8, 7, 7], m.bone);
          model.ball(0, 36, 1, [7, 5, 6], m.bone);
        });
        for (let y = 43; y < 72; y += 5) model.ball(0, y, -3, [4.4, 3, 5], oldBone);
        for (const [y, radius] of [
          [49, 11.4],
          [54.5, 14],
          [60, 15.6],
          [65.5, 16],
        ]) {
          model.at({ y, rx: 14 }, () =>
            model.ring(0, 0, 0, radius, 2, m.bone, {
              warp: (x, py, z) => [x, py, z * 1.25],
              stretch: 1.25,
            }),
          );
        }
        model.box(0, 58, 12.4, 5, 17, 3, m.bone, { round: 1.4 });
        for (const side of [-1, 1]) {
          model.rod([0, 68, 8], [side * 20, 71, 0], 2.8, m.bone);
          model.ball(side * 21, 70, 0, 5, m.bone);
        }
        addTatters(model, 38, 14, 17, m.red, 7);
        addBelt(model, 39, 14.4, 13);
        model.at({ y: 58, rz: 38 }, () => model.ring(0, 0, 0, 17, 2.2, m.leather));
        // One plate of old armor is left.
        model.at({ x: -22, y: 72, rz: 14 }, () => {
          model.ball(0, 0, 0, [11, 8, 11.6], m.darkSteel);
          model.ball(-1, -4, 0, [12, 6, 12.6], m.darkSteel);
          model.ring(-1, -4, 0, 12.2, 1.3, m.bronze);
          model.ball(0, 7, 3, 1.8, m.bronze);
        });
        swingArm(model, walk, -1, [-21, 68, 0], 12, () => {
          model.rod([-21, 66, 2], [-28, 55, 6], 3.2, m.bone);
          model.rod([-28, 55, 6], [-30, 47, 14], 3, m.bone);
          addRoundShield(model, -30, 48, 19, 20.5);
        });
        swingArm(model, walk, 1, [21, 69, 0], 20, () => {
          model.rod([21, 68, 2], [28, 56, 8], 3.2, m.bone);
          model.rod([28, 56, 8], [28, 49, 18], 3, m.bone);
          model.rod([30, 55, 8], [30.4, 49, 17], 1.5, oldBone);
          model.ball(28, 56, 8, 4.2, m.bone);
          addFist(model, [28, 48, 20], 4.6, m.bone);
          model.at({ x: 28, y: 48, z: 21, rx: 34, rz: -12 }, () => addCrudeSword(model, 42));
        });
      });
    });
    sway(model, walk, { bob: gait.bob, roll: 3 }, () =>
      refit(model, 72, 76, 0.93, () => addSkull(model)),
    );
  });
}

function addAxe(model) {
  model.rod([0, -34, 0], [0, 60, 0], 3.4, m.darkWood);
  addWraps(model, [0, -14, 0], [0, 12, 0], 4, 6, m.leather);
  model.ball(0, -36, 0, 4.4, m.darkSteel);
  for (const side of [-1, 1]) {
    model.melt(0, () => {
      model.at({ x: side * 11, y: 44, rx: 90 }, () => model.cone(0, -2.6, 0, 20, 20, 5.2, m.steel));
      for (const y of [72, 16]) {
        model.at({ x: side * 11, y, rx: 90 }, () =>
          model.cone(0, -9, 0, 18, 18, 18, m.steel, { isCut: true }),
        );
      }
    });
    // The darker body leaves a bright cutting edge.
    model.at({ x: side * 9, y: 44 }, () =>
      model.box(0, 0, 0, 16, 13, 6.4, m.darkSteel, { round: 2 }),
    );
    model.ball(side * 11, 44, 3.4, 1.6, m.bronze);
  }
  model.box(0, 44, 0, 12, 18, 11, m.iron);
  for (const y of [38, 50]) model.box(0, y, 0, 13.4, 2.6, 12, m.bronze, { round: 0.8 });
  model.cone(0, 58, 0, 3.6, 0, 12, m.steel, { round: 0 });
}

function buildOrc(model, walk) {
  const gait = GAITS.orc;
  model.at({ ry: TURN, s: 1.04 }, () => {
    model.at({ s: 1.05 }, () => {
      addLegs(model, {
        hip: 38,
        apart: 15,
        radius: 11.4,
        surface: orcSkin,
        boot: m.leather,
        walk,
        gait,
      });
      for (const side of [-1, 1]) {
        const { z, lift } = getStep(walk, side, gait);
        const [y, front] = [22 + lift * 0.6, side * 3 + 11 + (z - side * 7) * 0.4 + lift * 0.5];
        model.ball(side * 17, y, front, [8, 9, 5], m.darkSteel);
        model.cone(side * 17, y, front + 3, 2, 0, 5, m.steel, { round: 0 });
      }
      sway(model, walk, gait, () => {
        // Shoulders, chest and a belly with muscles.
        model.melt(4, () => {
          model.ball(0, 68, -3, [34, 25, 22], orcSkin);
          model.ball(0, 50, 0, [26, 18, 21], orcSkin);
          for (const side of [-1, 1]) {
            model.ball(side * 13, 74, 13, [14, 10, 9], orcSkin);
            model.ball(side * 7, 59, 17, [7, 5, 5], orcSkin);
            model.ball(side * 7, 51, 18, [7, 5, 5], orcSkin);
          }
        });
        model.rod([8, 80, 20.6], [19, 69, 20], 1.1, orcShade);
        addTatters(model, 44, 26, 22, m.leather, 11);
        addBelt(model, 45, 27, 24);
        addPouch(model, -20, 39, 20, 1.1);
        model.at({ y: 66, rz: 36 }, () => {
          model.ring(0, 0, 0, 31, 3.4, m.darkWood, {
            warp: (x, y, z) => [x, y, z * 1.24],
            stretch: 1.24,
          });
          for (const x of [-14, -5, 4, 13]) {
            model.ball(x, 1, Math.sqrt(33 ** 2 - x * x) / 1.24 + 1.2, 2, m.bronze);
          }
        });
        for (const side of [-1, 1]) {
          // Layered shoulder plates with spikes.
          model.at({ x: side * 37, y: 80, z: -2, rz: side * -14 }, () => {
            model.ball(0, 3, 0, [17, 13, 17], m.darkSteel);
            model.ball(side * 2, -3, 0, [18, 11, 18], m.darkSteel);
            model.ball(side * 3, -9, 0, [17, 9, 17], m.darkSteel);
            model.ring(side * 2, -3, 0, 18, 1.5, m.iron);
            for (const [x, z] of [
              [0, 0],
              [side * 9, 8],
              [side * 9, -8],
            ]) {
              model.cone(x, 11, z, 4.4, 0, 13, m.bone, { round: 0 });
            }
          });
        }
        swingArm(model, walk, -1, [-38, 74, 0], 24, () => {
          model.melt(4, () => {
            model.rod([-38, 72, 0], [-45, 58, 6], 10.4, orcSkin);
            model.rod([-45, 58, 6], [-45, 46, 17], 9.6, orcSkin, { end: 8 });
          });
          addWraps(model, [-45, 56, 9], [-45, 48, 16], 10, 2, m.leather);
          addFist(model, [-45, 43, 21], 9, orcSkin);
        });
        swingArm(model, walk, 1, [38, 74, 0], 13, () => {
          model.melt(4, () => {
            model.rod([38, 72, 2], [44, 58, 12], 10.4, orcSkin);
            model.rod([44, 58, 12], [43, 54, 23], 9.4, orcSkin, { end: 8 });
          });
          addWraps(model, [44, 57, 13], [43, 55, 20], 9.8, 2, m.leather);
          addFist(model, [43, 53, 26], 8.8, orcSkin);
          model.at({ x: 43, y: 54, z: 29, rx: 12, rz: -10, ry: 30, s: 0.95 }, () => addAxe(model));
        });
      });
    });
    sway(model, walk, { bob: gait.bob, roll: 2 }, () => {
      refit(model, 90, 94, 0.94, () => {
        model.melt(4, () => {
          model.ball(0, 107, 4, [23, 22, 22], orcSkin);
          model.box(0, 93, 14, 34, 17, 24, orcSkin, { round: 9 });
          model.rod([-15, 111, 23], [15, 111, 23], 4.6, orcSkin);
          for (const side of [-1, 1]) {
            model.ball(side * 13, 100, 18, [7, 5, 6], orcSkin);
            model.rod([side * 20, 106, 2], [side * 38, 115, -4], 6, orcSkin, { end: 1.4 });
          }
        });
        model.melt(2, () => {
          model.ball(0, 102, 27, [5.4, 4.6, 5], orcSkin);
          for (const side of [-1, 1]) model.ball(side * 4.6, 100, 26, 3.2, orcSkin);
        });
        for (const side of [-1, 1]) {
          model.ball(side * 2.6, 99.6, 30.4, 1.2, m.void);
          model.rod([side * 23, 107, 5], [side * 33, 112.4, 1], 3, orcShade, { end: 0.8 });
        }
        addEyes(model, {
          y: 106,
          z: 23.4,
          apart: 9.6,
          radius: 4.6,
          surface: redEye,
          lid: orcShade,
        });
        model.ball(0, 91.6, 24, [13, 2.6, 4.4], m.void);
        for (const side of [-1, 1]) {
          model.rod([side * 10, 89, 26], [side * 12.4, 102, 29.4], 3.6, m.bone, { end: 0.6 });
          model.cone(side * 4, 89.6, 26.6, 1.7, 0, 5, m.bone, { round: 0 });
        }
        // The helmet: a ridge, a band with nails, a nose guard and cheek plates.
        model.melt(0, () => {
          model.ball(0, 112, 2, [26, 23, 25.6], m.darkSteel);
          model.box(0, 93, 10, 70, 38, 70, m.void, { isCut: true });
        });
        model.at({ y: 112, z: 2 }, () => {
          model.ring(0, 0, 0, 25.4, 2.8, m.iron);
          for (let nail = 0; nail < 12; nail++) {
            model.at({ ry: nail * 30 + 15 }, () => model.ball(0, 0, 28, 1.6, m.bronze));
          }
        });
        model.at({ y: 112, z: 2, rx: 90, rz: 90 }, () =>
          model.ring(0, 0, 0, 24, 2.4, m.iron, { warpReach: 1 }),
        );
        model.box(0, 107, 28, 5, 13, 3, m.iron, { round: 1.2 });
        for (const side of [-1, 1]) {
          model.box(side * 22.4, 101, 8, 4, 18, 13, m.darkSteel, { round: 1.8 });
        }
        model.cone(0, 132, 2, 5, 0, 15, m.steel, { round: 0 });
      });
    });
  });
}

function buildTroll(model, walk) {
  const gait = GAITS.troll;
  model.at({ x: -8, ry: TURN, s: 0.95 }, () => {
    for (const side of [-1, 1]) {
      const step = getStep(walk, side, gait);
      const { z, lift } = step;
      const knee = [side * 23, 24 + lift * 0.6, z * 0.5 + 5 + lift * 0.5];
      model.melt(4, () => {
        model.rod([side * 20, 40, 0], knee, 15, trollSkin, { end: 13 });
        model.rod(knee, [side * 22, 9 + lift, z], 12.6, trollSkin, {
          end: 11,
        });
      });
      moveFoot(model, step, () => addBareFoot(model, side * 22, z, 13, trollSkin));
      const ankle = [side * 22, 12 + lift, z];
      addWraps(model, [side * 22, 20 + lift, z + 1], ankle, 13.4, 2, linen);
    }
    sway(model, walk, gait, () => {
      // A hunched back over a round, paler belly.
      model.melt(6, () => {
        model.ball(0, 82, -10, [43, 33, 30], trollSkin);
        model.ball(0, 56, 0, [35, 27, 30], trollSkin);
        for (const side of [-1, 1]) {
          model.ball(side * 42, 90, -4, 19, trollSkin);
          model.ball(side * 15, 82, 14, [17, 12, 11], trollSkin);
        }
      });
      model.ball(0, 57, 6, [29, 23, 26], trollBelly);
      model.ball(0, 55, 32.4, 1.7, trollShade);
      for (const [x, y, z, radius] of [
        [-24, 104, 6, 4],
        [-31, 97, 13, 3],
        [26, 98, 12, 3.4],
        [-14, 109, -6, 4.4],
      ]) {
        model.ball(x, y, z, radius, trollShade);
      }
      addTatters(model, 41, 33, 24, m.leather, 12);
      addBelt(model, 43, 34, 34);
      // Trophies on the belt.
      model.at({ x: -20, y: 32, z: 30, s: 0.24 }, () => {
        model.ball(0, 0, 0, [26, 24, 24], m.bone);
        model.box(0, -18, 8, 22, 18, 18, m.bone, { round: 6 });
        for (const side of [-1, 1]) model.ball(side * 10, -2, 21, 8, m.void);
      });
      addPouch(model, 21, 33, 30, 1.2);
      model.at({ y: 78, z: -2, rz: -34 }, () => {
        model.ring(0, 0, 0, 41, 4, m.darkWood);
        for (const x of [-16, -6, 4, 14])
          model.ball(x, 1.6, Math.sqrt(44 ** 2 - x * x), 2.2, m.bronze);
      });
      model.at({ x: -44, y: 98, z: -4, rz: 14 }, () => {
        model.ball(0, 2, 0, [21, 13, 20], m.darkSteel);
        model.ball(-2, -5, 0, [22, 11, 21], m.darkSteel);
        model.ring(-2, -5, 0, 21.6, 1.8, m.iron);
        for (const [x, z] of [
          [0, 2],
          [-11, 9],
          [-11, -9],
        ]) {
          model.cone(x, 11, z, 4.6, 0, 12, m.steel, { round: 0 });
        }
      });
      swingArm(model, walk, -1, [-48, 86, 0], 20, () => {
        model.melt(5, () => {
          model.rod([-50, 82, 0], [-59, 60, 8], 13.4, trollSkin, { end: 12 });
          model.rod([-59, 60, 8], [-61, 44, 18], 14, trollSkin, { end: 13 });
        });
        addWraps(model, [-59, 59, 10], [-61, 48, 16], 15.4, 3, m.leather);
        addFist(model, [-61, 38, 21], 13.4, trollSkin);
      });
      swingArm(model, walk, 1, [50, 86, 0], 10, () => {
        model.melt(5, () => {
          model.rod([50, 86, 0], [58, 70, 14], 13.6, trollSkin, { end: 12 });
          model.rod([58, 70, 14], [58, 65, 26], 13, trollSkin, { end: 12 });
        });
        addWraps(model, [58, 69, 15], [58, 66, 23], 14, 2, m.leather);
        addFist(model, [58, 64, 31], 12.4, trollSkin);
        // A tree trunk with iron bands and spikes.
        model.at({ x: 58, y: 64, z: 34, rx: 14, rz: 16 }, () => {
          model.rod([0, -20, 0], [0, 34, 0], 6, m.bark);
          model.ball(0, -22, 0, 7.4, m.iron);
          model.rod([0, 34, 0], [0, 76, 0], 11, m.bark, { end: 18.6, rough: 4 });
          for (const [y, radius] of [
            [46, 15],
            [70, 19],
          ]) {
            for (const lift of [-1.8, 1.8]) model.ring(0, y + lift, 0, radius, 2.4, m.darkSteel);
            for (let nail = 0; nail < 8; nail++) {
              model.at({ y, ry: nail * 45 }, () => model.ball(0, 0, radius + 2.6, 1.6, m.bronze));
            }
          }
          for (let spike = 0; spike < 7; spike++) {
            model.at({ y: 58, ry: spike * 51 + 20, rx: 90 }, () => {
              model.cone(0, 13, 0, 5.4, 4.6, 5, m.darkSteel);
              model.cone(0, 16, 0, 4, 0, 13, m.steel, { round: 0 });
            });
          }
        });
      });
      model.melt(5, () => {
        model.ball(0, 113, 16, [24, 21, 22], trollSkin);
        model.box(0, 99, 27, 38, 18, 26, trollSkin, { round: 9 });
        model.rod([-15, 118, 35], [15, 118, 35], 5, trollSkin);
        for (const side of [-1, 1]) {
          model.ball(side * 14, 106, 32, [7, 5, 6], trollSkin);
          model.rod([side * 21, 112, 12], [side * 38, 121, 6], 7, trollSkin, { end: 1.8 });
        }
      });
      model.melt(3, () => {
        model.ball(0, 109, 42, [7, 7.4, 7], trollSkin);
        for (const side of [-1, 1]) model.ball(side * 6, 106, 40, 4.2, trollSkin);
      });
      for (const side of [-1, 1]) {
        model.ball(side * 3.4, 104.4, 46.4, 1.7, m.void);
        model.rod([side * 24, 113.4, 14.6], [side * 34, 118.6, 11], 3.4, trollShade, { end: 0.8 });
      }
      model.ring(-35, 113, 10, 4, 1.2, m.gold);
      addEyes(model, {
        y: 112.6,
        z: 36,
        apart: 10.6,
        radius: 4.8,
        surface: yellowEye,
        lid: trollShade,
      });
      model.ball(0, 96, 38.6, [14, 3, 4.6], m.void);
      for (const side of [-1, 1]) {
        model.rod([side * 11, 94, 40], [side * 13.6, 109, 43.6], 4, m.bone, { end: 0.7 });
        model.cone(side * 4.4, 93.6, 41, 2, 0, 5.4, m.bone, { round: 0 });
      }
      // A mane of rough hair.
      for (const [x, z, lean, height] of [
        [-13, 14, 34, 19],
        [-7, 18, 16, 24],
        [0, 19, 0, 26],
        [7, 18, -16, 24],
        [13, 14, -34, 19],
        [-6, 6, 14, 22],
        [6, 6, -14, 22],
        [0, 0, 0, 20],
      ]) {
        model.at({ x, y: 127, z, rz: lean, rx: -16 }, () =>
          model.cone(0, 0, 0, 5.4, 0, height, m.darkWood, { round: 0.3 }),
        );
      }
    });
  });
}

function buildFlyingMonster(model, walk) {
  // The wings beat once per cycle, and each stroke down lifts the body.
  const beat = walk === null ? 0 : Math.sin(walk * FULL_TURN);
  const membrane = material('#9A4FC4', {
    pattern: mottled(9, 0.6, 0.9),
    shine: 0.2,
    tip: '#5B2486',
    tipAt: [6, -24],
  });
  const belly = material('#D9A6E8', { pattern: mottled(6, 0.3, 0.6), shine: 0.2 });
  model.at({ y: 34 - beat * 4, ry: 24, s: 1.05 }, () => {
    for (const side of [-1, 1]) {
      model.at({ x: side * 12, y: 58, z: -12, rz: side * (24 + beat * 27), ry: side * -14 }, () => {
        model.melt(2, () => {
          model.rod([0, 0, 0], [side * 38, 26, 0], 5, demonSkin, { end: 3.6 });
          model.ball(side * 38, 26, 0, 5, demonSkin);
          model.rod([side * 38, 26, 0], [side * 72, 6, 0], 3.6, demonSkin, { end: 1.2 });
        });
        model.rod([side * 38, 28, 1], [side * 42, 38, 4], 2.4, m.bone, { end: 0.5 });
        for (const [x, y, length] of [
          [20, -2, 46],
          [40, 0, 52],
          [58, -2, 34],
        ]) {
          model.at({ x: side * x, y, rz: side * (x - 42) * 0.5 }, () =>
            model.ball(0, 0, 0, [14, length / 2 + 6, 2.2], membrane),
          );
        }
        // Finger bones reach the edge of the wing and end in claws.
        for (const [x, y] of [
          [12, -20],
          [30, -26],
          [50, -26],
          [64, -14],
        ]) {
          model.rod([side * 38, 26, 1.4], [side * x, y, 1.4], 2.4, demonSkin, { end: 1 });
          model.rod([side * x, y, 1.4], [side * x, y - 6, 2], 1.2, m.bone, { end: 0.3 });
        }
        // Thin veins between them.
        for (const [x, y] of [
          [21, -14],
          [41, -18],
          [56, -10],
        ]) {
          model.rod([side * 38, 18, 2], [side * x, y, 2], 0.8, demonShade, { end: 0.4 });
        }
      });
    }
    model.melt(5, () => {
      model.ball(0, 50, 0, [21, 21, 18], demonSkin);
      model.ball(0, 32, -4, [13, 14, 12], demonSkin);
      for (const side of [-1, 1]) model.ball(side * 9, 56, 11, [9, 7, 7], demonSkin);
    });
    for (const [y, width, z] of [
      [53, 11, 12],
      [46, 12.4, 13],
      [39, 11, 11.4],
      [32, 8.4, 6.4],
    ]) {
      model.ball(0, y, z, [width, 5, 7], belly);
    }
    turnAround(model, [0, 28, -10], { ry: beat * 12, rz: beat * 6 }, () => {
      model.rod([0, 28, -10], [14, 14, -20], 6, demonSkin, { end: 4 });
      model.rod([14, 14, -20], [24, 5, -22], 4, demonSkin, { end: 2.4 });
      model.at({ x: 25, y: 4, z: -23, rz: -130 }, () => {
        model.cone(0, -3, 0, 8, 0, 16, demonShade, { sides: 4 });
      });
    });
    for (const side of [-1, 1]) {
      turnAround(model, [side * 9, 28, 4], { rx: beat * 9 }, () => {
        model.melt(2, () => {
          model.rod([side * 9, 28, 4], [side * 14, 18, 14], 6.4, demonSkin, { end: 5 });
          model.rod([side * 14, 18, 14], [side * 13, 7, 9], 4.4, demonSkin, { end: 3.6 });
        });
        for (const toe of [-1, 0, 1]) {
          model.rod([side * 13, 6, 10], [side * 13 + toe * 5, 1, 19], 2.4, demonShade, {
            end: 0.5,
          });
        }
      });
      model.melt(2, () => {
        model.rod([side * 18, 58, 6], [side * 27, 48, 12], 5, demonSkin, { end: 4 });
        model.rod([side * 27, 48, 12], [side * 23, 42, 23], 4, demonSkin, { end: 3.6 });
      });
      model.ring(side * 25, 45, 17, 5, 1.7, m.gold);
      for (const finger of [-1, 0, 1]) {
        model.rod([side * 23, 42, 24], [side * 21 + finger * 4, 37, 31], 2, demonShade, {
          end: 0.4,
        });
      }
    }
    model.at({ y: 67, z: 2, rx: 12 }, () => model.ring(0, 0, 0, 14, 2.8, m.darkSteel));
    refit(model, 68, 69, 0.95, () => {
      model.melt(4, () => {
        model.ball(0, 86, 6, [24, 22, 21], demonSkin);
        model.box(0, 75, 17, 27, 14, 20, demonSkin, { round: 7 });
        for (const side of [-1, 1]) {
          model.ball(side * 14, 80, 18, [8, 6, 7], demonSkin);
          model.rod([side * 20, 86, 0], [side * 40, 94, -8], 7, demonSkin, { end: 1 });
        }
        model.ball(0, 81, 27, [4.6, 3.4, 4], demonSkin);
      });
      for (const side of [-1, 1]) {
        model.ball(side * 2, 79.4, 30, 1, m.void);
        model.rod([side * 23, 87, 2], [side * 35, 92, -4], 3.4, belly, { end: 0.7 });
        // Curved horns with ridges.
        model.rod([side * 13, 100, 2], [side * 23, 112, -2], 6, m.bone, { end: 4.4 });
        model.rod([side * 23, 112, -2], [side * 26, 126, 1], 4.4, m.bone, { end: 0.8 });
        for (const share of [0.15, 0.45, 0.75]) {
          model.ball(
            side * (13 + 10 * share),
            100 + 12 * share,
            2 - 4 * share,
            6.5 - share * 1.4,
            oldBone,
          );
        }
      }
      addEyes(model, { y: 88, z: 21, apart: 10, radius: 7, surface: yellowEye, lid: demonShade });
      model.ball(0, 71.6, 25, [12, 4, 4.6], m.void);
      for (const x of [-8, -3, 3, 8]) {
        model.at({ x, y: 75, z: 28.4 - x * x * 0.03, rx: 180 }, () =>
          model.cone(0, 0, 0, 2.2, 0, Math.abs(x) > 5 ? 9 : 5, m.bone, { round: 0 }),
        );
      }
      for (const x of [-5.4, 0, 5.4]) {
        model.cone(x, 68, 27.6, 1.7, 0, 4.6, m.bone, { round: 0 });
      }
      for (const z of [10, 0, -10]) {
        model.at({ y: 106 - Math.abs(z) * 0.14, z, rx: -20 }, () =>
          model.cone(0, 0, 0, 4, 0, 10, demonShade, { round: 0.2 }),
        );
      }
    });
  });
}

function buildForestGuardian(model, walk) {
  const gait = GAITS['forest-guardian'];
  const moss = m.leaves('#336A24', '#8CC44A', [-16, 18]);
  const sprout = m.leaves('#5C8F2C', '#A9D65A', [-4, 6]);
  const amber = material('#7CFF5A', { glow: 0.9 });
  model.at({ ry: 26, s: 0.98 }, () => {
    for (const side of [-1, 1]) {
      const { z, lift } = getStep(walk, side, gait);
      // The legs are too stiff to bend, so each moves as a whole.
      model.at({ y: lift, z: z - side * 7 }, () => {
        model.melt(6, () => {
          model.rod([side * 20, 52, 0], [side * 28, 12, side * 6], 17, m.bark, {
            end: 14,
            rough: 3,
          });
          for (const toe of [-1, 0, 1]) {
            model.rod([side * 28, 9, side * 6], [side * 30 + toe * 18, 4, 28], 8, m.bark, {
              end: 2.6,
            });
          }
          model.rod([side * 34, 14, 0], [side * 48, 3, -4], 6, m.bark, { end: 2 });
        });
        // Roots wind up the legs.
        model.rod([side * 38, 4, 14], [side * 24, 24, 19], 3.4, m.darkWood, { end: 2.8 });
        model.rod([side * 24, 24, 19], [side * 36, 42, 9], 2.8, m.darkWood, { end: 2 });
        model.ball(side * 26, 30, 15, [8, 4, 5], moss, { rough: 2, roughSize: 4 });
      });
    }
    sway(model, walk, gait, () => {
      model.melt(9, () => {
        model.ball(0, 84, -4, [43, 41, 31], m.bark, { rough: 5, roughSize: 14 });
        model.cone(0, 40, 0, 32, 38, 34, m.bark, { rough: 4 });
        for (const side of [-1, 1]) {
          swingArm(model, walk, side, [side * 38, 104, 0], 9, () => {
            model.rod([side * 38, 104, 0], [side * 66, 79, 13], 17, m.bark, { end: 13, rough: 4 });
            model.rod([side * 66, 79, 13], [side * 67, 44, 30], 14, m.bark, { end: 16, rough: 4 });
          });
        }
      });
      // Ridges of bark cross the chest and the arms.
      for (const [from, to, radius] of [
        [[-24, 58, 22], [-30, 88, 19], 3.6],
        [[24, 56, 22], [31, 90, 18], 3.6],
        [[-10, 42, 30], [-15, 60, 28], 3.2],
        [[10, 42, 30], [14, 60, 28], 3.2],
        [[0, 38, 31], [1, 56, 30], 3],
        [[-60, 82, 25], [-62, 54, 38], 3.6],
        [[61, 84, 26], [64, 56, 42], 3.6],
        [[-74, 74, 20], [-74, 50, 36], 3],
      ]) {
        const draw = () => model.rod(from, to, radius, m.bark, { end: radius * 0.5, rough: 1.4 });
        const side = Math.sign(from[0]);
        if (Math.abs(from[0]) < 50) draw();
        else swingArm(model, walk, side, [side * 38, 104, 0], 9, draw);
      }
      // A knot in the trunk holds the light of the grove.
      model.at({ x: -17, y: 50, z: 29, rx: 82 }, () => {
        model.ring(0, 0, 0, 6.4, 2.4, m.darkWood);
        model.ball(0, -1, 0, [5, 2.4, 5], amber);
      });
      for (const side of [-1, 1]) {
        swingArm(model, walk, side, [side * 38, 104, 0], 9, () => {
          for (const finger of [-1, 0, 1]) {
            const x = side * 66 + finger * 8;
            model.rod([x, 40, 32], [x + finger * 3, 28, 42], 6.4, m.bark, { end: 5 });
            model.rod([x + finger * 3, 28, 42], [x + finger * 4, 16, 40], 5, m.bark, { end: 1.4 });
          }
          model.ball(side * 69, 64, 28, [8, 5, 8], sprout, { rough: 3, roughSize: 4 });
        });
        model.ball(side * 48, 116, -4, [23, 15, 21], moss, { rough: 6, roughSize: 7 });
        model.ball(side * 62, 104, 2, [12, 8, 13], moss, { rough: 5, roughSize: 6 });
        model.at({ x: side * 17, y: 97, z: 26, rz: side * 22 }, () => {
          model.ball(0, 0, 0, [13, 9, 9], m.void);
          model.ball(0, 0, 6, [9, 5.5, 5], greenEye);
        });
        // Heavy brows, cheeks and antlers.
        model.rod([side * 5, 104, 34], [side * 34, 116, 22], 6.4, m.bark, { rough: 2, end: 4.6 });
        model.rod([side * 9, 109, 32], [side * 30, 121, 20], 4, m.bark, { rough: 1.4, end: 2 });
        model.rod([side * 32, 90, 24], [side * 25, 74, 29], 4.4, m.bark, { rough: 1.4, end: 3 });
        model.rod([side * 24, 128, -4], [side * 46, 158, -8], 6.6, m.bark, { end: 2 });
        model.rod([side * 34, 142, -6], [side * 58, 148, 0], 4.2, m.bark, { end: 1.2 });
        model.rod([side * 41, 151, -7], [side * 36, 165, -5], 3, m.bark, { end: 0.8 });
        model.rod([side * 50, 146, -2], [side * 57, 157, 0], 2.4, m.bark, { end: 0.7 });
        for (const [x, y, z] of [
          [46, 160, -8],
          [59, 149, 1],
          [57, 158, 0],
        ]) {
          model.ball(side * x, y, z, [5.4, 4, 5], sprout, { rough: 2, roughSize: 3 });
        }
      }
      model.rod([0, 100, 34], [0, 87, 40], 5, m.bark, { rough: 1.6, end: 6.4 });
      model.ball(0, 73, 25, [23, 10, 9], m.void);
      model.rod([-24, 63, 26], [24, 63, 26], 5, m.bark, { rough: 1.6 });
      for (const x of [-16, -9.5, -3, 3, 9.5, 16]) {
        const z = 33 - x * x * 0.012;
        model.cone(x, 65, z, 3, 0, 9 + (Math.abs(x) % 3), m.bone, { round: 0 });
        model.at({ x: x + 2.6, y: 83, z: z - 1, rx: 180 }, () =>
          model.cone(0, 0, 0, 3, 0, 8, m.bone, { round: 0 }),
        );
      }
      for (const [x, y, z, radius] of [
        [0, 130, 0, 25],
        [-24, 124, 4, 18],
        [24, 124, 4, 18],
        [-10, 142, -4, 17],
        [14, 143, -6, 16],
        [0, 120, 20, 14],
        [-15, 131, 16, 11],
        [16, 130, 15, 11],
      ]) {
        model.ball(x, y, z, radius, moss, { rough: 7, roughSize: 7 });
      }
      // Mushrooms and berries grow on it.
      for (const [x, y, z, size] of [
        [-56, 124, 10, 1],
        [-47, 127, 14, 0.7],
        [52, 125, 9, 0.9],
      ]) {
        model.at({ x, y, z, s: size }, () => {
          model.cone(0, 0, 0, 3, 2.4, 9, m.bone);
          model.ball(0, 9, 0, [8, 5, 8], m.red);
          for (const [dx, dz] of [
            [-3, 4],
            [3, 5],
            [0, 0],
          ]) {
            model.ball(dx, 13 - Math.abs(dz) * 0.4, dz, 1.5, m.bone);
          }
        });
      }
      for (const [x, y, z] of [
        [-20, 136, 20],
        [-14, 133, 24],
        [22, 139, 12],
      ]) {
        model.ball(x, y, z, 3, m.red);
      }
    });
  });
}

function addAldricArmor(model) {
  model.melt(4, () => {
    model.ball(0, 76, 0, [24.6, 17, 17], m.steel);
    model.ball(0, 58, 0, [18, 15, 14.4], m.steel);
    for (const side of [-1, 1]) model.ball(side * 9.6, 76, 10, [11, 10, 8.6], m.steel);
  });
  // Plates below the chest, with gold edges.
  for (const [y, radius] of [
    [61, 18.6],
    [55, 18],
  ]) {
    model.ring(0, y, 0, radius, 1.6, m.gold, {
      warp: (x, py, z) => [x, py, z * 1.18],
      stretch: 1.18,
    });
  }
  // A blue tabard with a gold hem and the sign of the kingdom.
  model.box(0, 66, 14.6, 15, 32, 8, m.blue, { round: 3 });
  for (const side of [-1, 1]) model.box(side * 7.6, 66, 15.4, 1.7, 32, 7.6, m.gold, { round: 0.6 });
  model.box(0, 70, 19, 3, 16, 2.4, m.gold, { round: 0.9 });
  model.box(0, 73, 19, 11, 3, 2.4, m.gold, { round: 0.9 });
  model.at({ y: 80, z: 18.6, rz: 45 }, () => model.box(0, 0, 0, 4, 4, 2.4, m.gold, { round: 0.6 }));
  for (const side of [-1, 1]) {
    // Three overlapping shoulder plates.
    model.at({ x: side * 28, y: 82, rz: side * -14 }, () => {
      model.ball(side * 2, -8, 0, [12.6, 8, 12.8], m.steel);
      model.ring(side * 2, -9, 0, 12.4, 1.3, m.gold);
      model.ball(side, -3, 0, [13.8, 9, 14], m.steel);
      model.ring(side, -4, 0, 13.6, 1.4, m.gold);
      model.ball(0, 3, 0, [13.4, 10, 13.6], m.steel);
      model.ring(0, 2, 0, 13.2, 1.5, m.gold);
      model.ball(side * 3, 4, 12.6, 2.6, m.blue);
      model.at({ x: side * 3, y: 4, z: 12.4, rx: 80 }, () => model.ring(0, 0, 0, 2.8, 0.9, m.gold));
    });
  }
  // A neck guard.
  model.cone(0, 86, 0, 15.6, 12.6, 8, m.steel);
  model.at({ y: 94, rx: 8 }, () => model.ring(0, 0, 0, 13, 2.2, m.gold));
  model.at({ y: 87.6, rx: 8 }, () => model.ring(0, 0, 0, 16, 2, m.gold));
}

function addSword(model) {
  const blade = material('#5FB2FF', { glow: 0.5, shine: 1, gloss: 40 });
  const core = material('#D6F1FF', { glow: 1.1 });
  model.rod([0, -11, 0], [0, 6, 0], 2.6, m.darkBlue);
  addWraps(model, [0, -10, 0], [0, 5, 0], 3.1, 4, m.gold);
  model.ball(0, -14, 0, 4, m.gold);
  model.ball(0, -14, 3, 2, m.blue);
  for (const side of [-1, 1]) {
    model.rod([0, 8, 0], [side * 12, 9.6, 0], 3, m.gold, { end: 2.2 });
    model.ball(side * 13, 10.4, 0, 3, m.gold);
  }
  model.ball(0, 8, 3, 2.4, m.blue);
  model.box(0, 35, 0, 10, 52, 3, blade, { round: 1.2 });
  model.cone(0, 60, 0, 5, 0, 12, blade, { sides: 4, round: 0 });
  model.box(0, 35, 0, 2.6, 46, 4.2, core, { round: 1 });
}

function addCape(model) {
  const folds = (thickness) => ({
    round: thickness / 2.2,
    warp: (x, y, z) => [x * (1 + y * 0.006), y, z + Math.sin(x * 0.3 + y * 0.02) * 3.4 - y * 0.06],
    warpReach: 14,
    stretch: 1.6,
  });
  model.at({ y: 48, z: -18, rx: 8 }, () => {
    model.box(0, 0, 0, 50, 74, 4, m.blue, folds(4));
    model.box(0, -35, 0, 50, 3.4, 5.4, m.gold, folds(4.4));
  });
  for (const side of [-1, 1]) {
    model.rod([side * 9, 91, 10], [side * 22, 88, 0], 3, m.blue, { end: 5 });
    model.ball(side * 10, 90, 12.4, 2.8, m.gold);
  }
}

function addAldricLegs(model, walk) {
  const gait = GAITS['sir-aldric'];
  for (const side of [-1, 1]) {
    const step = getStep(walk, side, gait);
    const x = side * 12;
    const kneeY = 25 + step.lift * 0.6;
    const kneeZ = step.z * 0.4 + 3 + step.lift * 0.5;
    const hip = [side * 10, 42 + getBob(walk, gait.bob), 0];
    model.rod(hip, [x, kneeY, kneeZ], 8.4, m.darkSteel, { end: 7.4 });
    model.rod([x, kneeY, kneeZ], [x, 9 + step.lift, step.z], 7.6, m.steel, { end: 6.2 });
    const shin = [17 + step.lift * 0.8, step.z * 0.7 + 7 + step.lift * 0.25];
    model.box(x, ...shin, 3, 16, 3.4, m.gold, { round: 1 });
    // The knee plate.
    model.ball(x, kneeY + 1, kneeZ + 5, [7.4, 7, 5], m.steel);
    model.ring(x, kneeY - 3.4, kneeZ - 1, 7.4, 1.4, m.gold);
    model.at({ x, y: kneeY + 1, z: kneeZ + 9.6, rz: 45 }, () =>
      model.box(0, 0, 0, 4.6, 4.6, 2, m.gold, { round: 0.6 }),
    );
    moveFoot(model, step, () => {
      for (const [z, length, height] of [
        [3, 18, 11],
        [9, 14, 9],
        [14, 10, 7],
      ]) {
        model.box(x, height / 2, step.z + z, 15, height, length, m.steel, { round: 3.6 });
      }
      model.ring(x, 11, step.z, 6.8, 1.5, m.gold);
    });
  }
}

/** One sword blow. `arm` lifts the sword arm (negative is up) and `twist` turns the body. */
const BLOW = [
  { arm: -62, twist: 10 },
  { arm: -92, twist: 18 },
  { arm: -36, twist: 2 },
  { arm: 22, twist: -18 },
  { arm: 40, twist: -24 },
  { arm: 30, twist: -17 },
  { arm: 15, twist: -8 },
  { arm: 5, twist: -2 },
];

function buildSirAldric(model, { walk = null, blow = null } = {}) {
  const gait = GAITS['sir-aldric'];
  const strike = blow === null ? null : BLOW[blow];
  const turnBody = (draw) =>
    strike ? model.at({ ry: strike.twist }, draw) : sway(model, walk, gait, draw);
  const addSwordArm = () => {
    model.rod([29, 74, 2], [36, 64, 10], 6.8, m.darkSteel);
    model.rod([36, 64, 10], [36, 59, 20], 6.4, m.steel, { end: 5.8 });
    model.ball(37, 64, 9, 6.8, m.steel);
    model.at({ x: 36, y: 60, z: 17, rx: 64 }, () => model.ring(0, 0, 0, 6.6, 1.7, m.gold));
    addFist(model, [36, 58, 23], 6.2, m.darkSteel);
    model.at({ x: 36, y: 58, z: 25, rx: 26, rz: -12, s: 0.94 }, () => addSword(model));
  };
  model.at({ ry: TURN, s: 1.16 }, () => {
    model.at({ s: 1.06 }, () => {
      addAldricLegs(model, walk);
      turnBody(() => {
        addCape(model);
        // Hip plates over a blue skirt.
        model.cone(0, 30, 0, 22, 16, 18, m.darkBlue);
        for (const side of [-1, 1]) {
          for (const [turn, drop] of [
            [34, 0],
            [78, 1],
          ]) {
            model.at({ ry: side * turn, y: 42 }, () =>
              model.at({ z: 18.6, rx: -14 }, () => {
                model.box(0, -7 - drop, 0, 14, 16, 3.4, m.steel, { round: 1.6 });
                model.box(0, -14 - drop, 0.4, 14.4, 2, 3.8, m.gold, { round: 0.7 });
              }),
            );
          }
        }
        model.box(0, 36, 19, 11, 22, 3, m.blue, { round: 1.2 });
        model.box(0, 25.4, 19.4, 11.4, 2.2, 3.4, m.gold, { round: 0.8 });
        addBelt(model, 48, 18, 17);
        addAldricArmor(model);
        swingArm(model, walk, -1, [-29, 74, 0], 22, () => {
          model.rod([-29, 74, 0], [-34, 62, 6], 6.8, m.darkSteel);
          model.rod([-34, 62, 6], [-33, 54, 15], 6.4, m.steel, { end: 5.6 });
          model.ball(-34.4, 62, 4, 6.8, m.steel);
          model.cone(-33, 52, 13, 8.2, 6.6, 5, m.gold);
          addFist(model, [-33, 50, 17], 6.2, m.darkSteel);
        });
        if (strike) turnAround(model, [29, 74, 2], { rx: strike.arm }, addSwordArm);
        else swingArm(model, walk, 1, [29, 74, 2], 12, addSwordArm);
        model.cone(0, 88, 0, 10, 9, 12, m.skin);
      });
    });
    sway(model, walk, { bob: gait.bob, roll: 2 }, () =>
      model.at({ y: 118, z: 1, s: 0.88 }, () => addAldricHead(model)),
    );
  });
}

/** How far the goblin has tipped over backwards in each frame, in degrees. */
const FALL = [8, 22, 40, 60, 78, 88, 84, 87];

/**
 * How each enemy falls on its back. `slide` moves the feet forwards, which also keeps the head
 * inside the picture, and `lift` keeps a thick body above the ground.
 */
const DEFEATS = {
  goblin: { slide: 0.62, lift: 0.14 },
  skeleton: { slide: 0.62, lift: 0.12 },
  orc: { slide: 0.56, lift: 0.18 },
  troll: { slide: 0.56, lift: 0.22 },
  // It drops out of the air with its wings thrown up.
  'flying-monster': { slide: 0.6, lift: 0.1, drift: 0.3, walk: 0.25, spin: 0.1 },
  'forest-guardian': { slide: 0.56, lift: 0.3, drift: 0.14 },
};

function buildDefeat(model, id, share) {
  const { slide, lift, drift = 0, walk = null, spin = 0 } = DEFEATS[id];
  const angle = FALL[Math.round(share * FALL.length)];
  const place = { x: angle * drift, y: angle * lift, z: angle * slide };
  // It falls along the way it faces, so the turn is undone inside.
  model.at({ ry: TURN }, () =>
    model.at({ ...place, rx: -angle, rz: angle * spin }, () =>
      model.at({ ry: -TURN }, () => ENEMIES[id](model, walk)),
    ),
  );
}

const ENEMIES = {
  goblin: buildGoblin,
  skeleton: buildSkeleton,
  orc: buildOrc,
  troll: buildTroll,
  'flying-monster': buildFlyingMonster,
  'forest-guardian': buildForestGuardian,
};

/** Matches WALK_SHEET in src/presentation/game/battleManifest.ts. */
const WALK_SHEET = { columns: 4, frames: 12 };

module.exports = [
  ...Object.entries(ENEMIES).flatMap(([id, build]) => {
    const unit = { ...UNIT, pixelWidth: id === 'forest-guardian' ? 340 : 200 };
    return [
      { ...unit, file: `enemies/${id}.png`, build: (model) => build(model, null) },
      { ...unit, file: `enemies/${id}-walk.png`, sheet: WALK_SHEET, build },
      {
        ...unit,
        file: `enemies/${id}-defeat.webp`,
        sheet: { columns: 4, frames: FALL.length },
        build: (model, share) => buildDefeat(model, id, share),
      },
    ];
  }),
  { file: 'heroes/sir-aldric/unit.png', ...UNIT, build: (model) => buildSirAldric(model) },
  {
    ...UNIT,
    file: 'heroes/sir-aldric/unit-walk.webp',
    sheet: WALK_SHEET,
    build: (model, walk) => buildSirAldric(model, { walk }),
  },
  {
    ...UNIT,
    file: 'heroes/sir-aldric/unit-attack.webp',
    sheet: { columns: 4, frames: BLOW.length },
    build: (model, share) => buildSirAldric(model, { blow: Math.round(share * BLOW.length) }),
  },
  {
    file: 'heroes/sir-aldric/portrait.png',
    width: 200,
    height: 200,
    pixelWidth: 256,
    ground: [96, 152],
    pitch: 6,
    hasShadow: false,
    isOpen: true,
    isDetailed: true,
    backdrop: ['#4AA3FF', '#0C3E9E'],
    build: buildPortrait,
  },
];
