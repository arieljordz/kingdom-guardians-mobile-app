/** The enemies of the desert, the mountains and the volcano. Same frame and scale as in units.js. */
const m = require('../materials');
const { material, patterns } = require('../sculpt');
const {
  addBelt,
  addEyes,
  addFist,
  addLegs,
  addRoundShield,
  addTatters,
  addWraps,
  hide,
  TURN,
} = require('./body');
const { FULL_TURN, getBob, getStep, moveFoot, sway, swingArm, turnAround } = require('./walk');

const { mottled } = patterns;

const yellowEye = material('#FFC81E', { glow: 0.7 });
const redEye = material('#FF5A2A', { glow: 1.5 });
const blueEye = material('#9FF0FF', { glow: 1.6 });
const lava = material('#FF7A1E', { glow: 1.5 });
const flame = material('#FFB23A', { glow: 1.4 });

const GAITS = {
  jackal: { length: 17, height: 11, bob: 5, twist: 3, roll: 3 },
  'sand-raider': { length: 20, height: 13, bob: 5, twist: 12, roll: 6 },
  burrower: { length: 9, height: 8, bob: 3, twist: 3, roll: 3 },
  'ice-golem': { length: 17, height: 13, bob: 5, twist: 8, roll: 7 },
  'fire-imp': { length: 20, height: 16, bob: 7, twist: 14, roll: 8 },
  'magma-brute': { length: 18, height: 13, bob: 5, twist: 8, roll: 7 },
  dragon: { length: 15, height: 12, bob: 4, twist: 3, roll: 3 },
};

/** Four legs that step in diagonal pairs. `shape` lists the front pair, then the back pair. */
function addFourLegs(model, { walk, gait, surface, claw, shape }) {
  for (const [index, { x, z, hip, radius, bend }] of shape.entries()) {
    for (const side of [-1, 1]) {
      const step = getStep(walk, index === 0 ? side : -side, gait);
      const [footX, footZ] = [side * x, z + step.z];
      const knee = [footX * 1.08, hip * 0.5 + step.lift * 0.6, z + step.z * 0.4 + bend];
      model.melt(3, () => {
        model.rod([footX * 0.8, hip + getBob(walk, gait.bob), z], knee, radius, surface, {
          end: radius * 0.72,
        });
        model.rod(knee, [footX, radius * 0.7 + step.lift, footZ], radius * 0.7, surface, {
          end: radius * 0.56,
        });
      });
      moveFoot(model, { ...step, z: footZ }, () => {
        model.ball(footX, radius * 0.5, footZ + 2, [radius * 0.8, radius * 0.5, radius], surface);
        for (const toe of [-1, 0, 1]) {
          const toeX = footX + toe * radius * 0.5;
          model.rod(
            [toeX, radius * 0.45, footZ + radius],
            [toeX, 1, footZ + radius * 1.6],
            1.6,
            claw,
            {
              end: 0.4,
            },
          );
        }
      });
    }
  }
}

function buildJackal(model, walk) {
  const gait = GAITS.jackal;
  const fur = hide('#B07A3C', '#DDB06A');
  const mane = hide('#4A3020', '#6E4A2C');
  model.at({ ry: 56, s: 1.14 }, () => {
    addFourLegs(model, {
      walk,
      gait,
      surface: fur,
      claw: m.black,
      shape: [
        { x: 9, z: 18, hip: 46, radius: 6.4, bend: 3 },
        { x: 9, z: -20, hip: 46, radius: 7.6, bend: -7 },
      ],
    });
    sway(model, walk, gait, () => {
      model.melt(6, () => {
        model.ball(0, 50, 14, [14, 16, 17], fur);
        model.ball(0, 50, -2, [11, 11, 20], fur);
        model.ball(0, 50, -20, [13, 14, 15], fur);
        model.rod([0, 56, 22], [0, 74, 35], 10, fur, { end: 8 });
      });
      // A dark ridge of hair from the neck to the tail.
      for (let hair = 0; hair < 9; hair++) {
        const z = 33 - hair * 7;
        const y = z > 16 ? 60 + (z - 16) * 1.2 : 61;
        model.at({ y, z, rx: -34 }, () => model.cone(0, 0, 0, 4, 0, 12, mane, { round: 0.3 }));
      }
      const wag = walk === null ? 0 : Math.sin(walk * FULL_TURN) * 14;
      turnAround(model, [0, 54, -32], { ry: wag }, () =>
        model.melt(4, () => {
          model.rod([0, 54, -32], [0, 46, -48], 4, fur, { end: 6 });
          model.rod([0, 46, -48], [0, 36, -62], 6, mane, { end: 1.6 });
        }),
      );
      // A raider's saddlecloth and a spiked collar.
      model.ball(0, 53, -2, [13.4, 11, 13], m.red);
      for (const z of [-13, 9]) {
        model.at({ y: 52, z, rx: 90 }, () => model.ring(0, 0, 0, 12.6, 1.5, m.gold));
      }
      model.at({ y: 66, z: 29, rx: 38 }, () => {
        model.ring(0, 0, 0, 9.6, 2.4, m.leather);
        for (let spike = 0; spike < 8; spike++) {
          model.at({ ry: spike * 45, z: 0 }, () =>
            model.at({ z: 11, rx: 90 }, () =>
              model.cone(0, 0, 0, 1.8, 0, 5, m.steel, { round: 0 }),
            ),
          );
        }
      });
      model.melt(4, () => {
        model.ball(0, 81, 38, [14, 13, 14], fur);
        model.rod([0, 78, 46], [0, 74, 64], 7.4, fur, { end: 4.4 });
      });
      model.ball(0, 76.6, 68, [3.4, 2.8, 2.6], m.black);
      model.rod([0, 70, 48], [0, 68, 61], 4, fur, { end: 2.6 });
      model.ball(0, 71.6, 56, [4.6, 1.6, 9], m.void);
      for (const side of [-1, 1]) {
        for (const z of [54, 59, 63]) {
          model.at({ x: side * 3.6, y: 73, z, rx: 180 }, () =>
            model.cone(0, 0, 0, 1.2, 0, 4.4, m.bone, { round: 0 }),
          );
        }
        model.at({ x: side * 8, y: 90, z: 34, rz: side * -14 }, () => {
          model.cone(0, 0, 0, 6.4, 0.6, 24, fur, { round: 0.6 });
          model.cone(0, 2, 3, 3.6, 0.3, 17, mane, { round: 0.4 });
        });
      }
      model.at({ z: 39 }, () =>
        addEyes(model, { y: 84, z: 9, apart: 7.4, radius: 3.6, surface: yellowEye, lid: mane }),
      );
    });
  });
}

function buildSandRaider(model, walk) {
  const gait = GAITS['sand-raider'];
  const robe = material('#C9A25E', { pattern: mottled(8, 0.35, 0.8) });
  const scarf = material('#A83A24', { pattern: mottled(8, 0.3, 0.8), shine: 0.1 });
  model.at({ x: -9, ry: TURN, s: 1.12 }, () => {
    model.at({ s: 1.06 }, () => {
      addLegs(model, {
        hip: 38,
        apart: 10,
        radius: 7.6,
        surface: robe,
        boot: m.leather,
        walk,
        gait,
      });
      sway(model, walk, gait, () => {
        model.melt(4, () => {
          model.ball(0, 66, 0, [21, 17, 15], m.bronze);
          model.ball(0, 50, 0, [16, 14, 13], m.bronze);
        });
        // Rows of overlapping scales.
        for (const [y, radius] of [
          [48, 14.6],
          [55, 16],
          [62, 18],
          [69, 18.4],
        ]) {
          for (let scale = -4; scale <= 4; scale++) {
            const angle = scale * 0.32 + (y % 2) * 0.16;
            const [x, z] = [Math.sin(angle) * radius * 1.16, Math.cos(angle) * radius * 0.84];
            model.ball(x, y, z, [4.2, 4.6, 2], y % 2 ? m.gold : m.bronze);
          }
        }
        addTatters(model, 43, 16, 25, robe, 10);
        addBelt(model, 43, 17, 15);
        model.at({ y: 60, rz: -36 }, () => model.ring(0, 0, 0, 20, 2.6, scarf));
        for (const side of [-1, 1]) {
          model.at({ x: side * 23, y: 74, rz: side * -16 }, () => {
            model.ball(0, 0, 0, [12, 8, 12], m.bronze);
            model.ring(0, -2, 0, 12, 1.6, m.gold);
          });
        }
        swingArm(model, walk, -1, [-22, 72, 0], 14, () => {
          model.rod([-22, 71, 0], [-29, 58, 6], 6, robe, { end: 5.4 });
          model.rod([-29, 58, 6], [-30, 50, 16], 5.4, m.skin);
          addRoundShield(model, -31, 50, 21, 18);
        });
        swingArm(model, walk, 1, [22, 72, 0], 18, () => {
          model.rod([22, 71, 2], [30, 60, 9], 6, robe, { end: 5.4 });
          model.rod([30, 60, 9], [31, 55, 20], 5.2, m.skin);
          addWraps(model, [30, 59, 10], [31, 56, 18], 5.8, 2, m.leather);
          addFist(model, [31, 54, 23], 5.4, m.skin);
          // A curved sword.
          model.at({ x: 31, y: 54, z: 25, rx: 26, rz: -12 }, () => {
            model.rod([0, -9, 0], [0, 7, 0], 2.6, m.darkWood);
            model.ball(0, -11, 0, 3.4, m.gold);
            model.box(0, 8, 0, 15, 3.4, 5.6, m.gold, { round: 1.4 });
            let from = [0, 9, 0];
            for (const [x, y, width] of [
              [1, 22, 4],
              [5, 35, 4.8],
              [12, 46, 4.6],
              [22, 54, 3],
              [30, 57, 0.6],
            ]) {
              const last = from;
              model.at({ s: 1 }, () =>
                model.rod(last, [x, y, 0], 4, m.steel, {
                  end: width,
                  warp: (px, py, pz) => [px, py, pz * 2.4],
                  stretch: 2.4,
                }),
              );
              from = [x, y, 0];
            }
          });
        });
      });
    });
    sway(model, walk, { bob: gait.bob, roll: 2 }, () => {
      model.at({ y: 2 }, () => {
        model.ball(0, 100, 2, [19, 20, 19], m.skin);
        // Only the eyes show between the scarf and the turban.
        model.melt(3, () => {
          model.ball(0, 90, 4, [20.4, 13, 20], scarf);
          model.ball(0, 80, 2, [18, 8, 16], scarf);
        });
        model.rod([-10, 84, -12], [-20, 62, -20], 6, scarf, { end: 3 });
        model.melt(2, () => {
          model.ball(0, 116, 0, [23, 13, 22], robe);
          for (const [tilt, y] of [
            [12, 112],
            [-10, 117],
            [6, 122],
          ]) {
            model.at({ y, rz: tilt }, () => model.ring(0, 0, 0, 19, 5, robe));
          }
        });
        model.ball(0, 114, 23.6, [4.6, 5.4, 2.6], m.gold);
        model.ball(0, 114, 25.6, 2.6, redEye);
        model.rod([0, 118, 23], [2, 137, 18], 1.8, m.bone, { end: 0.6 });
        addEyes(model, {
          y: 102.6,
          z: 17,
          apart: 7.6,
          radius: 4.2,
          surface: m.bone,
          lid: m.hair,
        });
      });
    });
  });
}

function buildBurrower(model, walk) {
  const gait = GAITS.burrower;
  const shell = hide('#7A4A22', '#C98A3E');
  const plate = hide('#58330F', '#8E5A24');
  const flesh = hide('#C79A62', '#E0BC86');
  model.at({ ry: 44, s: 1.16 }, () => {
    // Six legs, of which three touch the ground at any time.
    for (const [index, z] of [16, -4, -24].entries()) {
      for (const side of [-1, 1]) {
        const step = getStep(walk, index % 2 ? -side : side, gait);
        const knee = [side * 36, 34 + step.lift, z + step.z * 0.5];
        model.rod([side * 16, 26, z], knee, 5, plate, { end: 4 });
        model.rod(knee, [side * 45, step.lift, z + step.z], 4, shell, { end: 1 });
        model.ball(...knee, 4.8, shell);
      }
    }
    sway(model, walk, gait, () => {
      model.ball(0, 28, -4, [25, 15, 36], flesh);
      // Overlapping plates cover its back.
      for (const [z, y, width, height] of [
        [-36, 27, 17, 14],
        [-24, 32, 23, 18],
        [-10, 35, 27, 21],
        [5, 36, 28, 22],
        [19, 34, 25, 20],
      ]) {
        model.at({ y, z, rx: -12 }, () => {
          model.ball(0, 0, 0, [width, height, 13], z % 2 ? shell : plate);
          model.at({ rx: 90 }, () =>
            model.ring(0, 7, 0, width * 0.84, 1.8, plate, {
              warp: (x, py, pz) => [x, py, (pz * width) / height],
              stretch: width / height,
            }),
          );
          model.at({ y: height - 2, rx: -24 }, () =>
            model.cone(0, 0, 0, 4.6, 0, 11, m.bone, { round: 0.2 }),
          );
        });
      }
      model.melt(4, () => {
        model.ball(0, 32, 36, [17, 14, 15], shell);
        model.ball(0, 27, 46, [11, 8, 8], shell);
      });
      for (const side of [-1, 1]) {
        model.rod([side * 6, 24, 50], [side * 9, 20, 61], 3.4, m.bone, { end: 2.4 });
        model.rod([side * 9, 20, 61], [side * 2, 18, 68], 2.4, m.bone, { end: 0.4 });
        model.rod([side * 7, 42, 42], [side * 16, 58, 54], 1.6, plate, { end: 0.6 });
        // Shovel claws for digging.
        swingArm(model, walk, side, [side * 24, 32, 22], 16, () => {
          model.rod([side * 20, 32, 22], [side * 38, 34, 36], 8, shell, { end: 9 });
          model.ball(side * 38, 34, 36, 9.6, plate);
          model.at({ x: side * 38, y: 31, z: 48, rx: 14, ry: side * -14 }, () => {
            model.ball(0, 0, 0, [13, 7, 14], shell);
            for (const finger of [-1, 0, 1]) {
              model.rod([finger * 8, 0, 9], [finger * 10, -5, 27], 4.4, m.bone, { end: 0.7 });
            }
          });
        });
      }
      addEyes(model, { y: 37, z: 45, apart: 8.6, radius: 4.4, surface: yellowEye, lid: plate });
    });
  });
}

/**
 * A giant of loose stones. `stone` draws one of them, and `decorate` adds what makes each giant its
 * own inside the swaying body.
 */
function addGiant(model, walk, gait, { stone, joint, decorate, decorateArm, head }) {
  for (const side of [-1, 1]) {
    const step = getStep(walk, side, gait);
    const knee = [side * 21, 25 + step.lift * 0.6, step.z * 0.5 + 4 + step.lift * 0.4];
    model.rod([side * 17, 44, 0], [side * 21, 12 + step.lift, step.z], 9, joint);
    stone(...knee, 25, 21, 25, side * 8);
    moveFoot(model, step, () => stone(side * 21, 8, step.z + 5, 31, 16, 36, side * -4));
  }
  sway(model, walk, gait, () => {
    model.rod([0, 44, 0], [0, 92, 0], 18, joint);
    stone(0, 49, 0, 46, 20, 34, 5);
    stone(0, 82, -3, 74, 44, 46, -4);
    for (const side of [-1, 1]) {
      const swing = side < 0 ? 20 : 15;
      swingArm(model, walk, side, [side * 44, 94, 0], swing, () => {
        model.rod([side * 40, 92, 0], [side * 57, 46, 16], 9, joint);
        stone(side * 47, 95, -2, 33, 29, 34, side * -14);
        stone(side * 55, 69, 7, 25, 24, 26, side * 9);
        stone(side * 58, 45, 17, 32, 30, 33, side * -7);
        for (const finger of [-1, 0, 1]) {
          stone(side * 58 + finger * 10, 29, 26, 9, 14, 12, finger * 6);
        }
        decorateArm(side);
      });
    }
    decorate();
    model.at({ y: 113, z: 12 }, head);
  });
}

function buildIceGolem(model, walk) {
  const ice = material('#5FA9DC', {
    pattern: mottled(12, 0.35, 1.4),
    shine: 0.9,
    gloss: 40,
    glow: 0.12,
    tip: '#C9EEFF',
    tipAt: [-14, 22],
  });
  const core = material('#2E7CC4', { glow: 0.5, shine: 0.8, gloss: 40 });
  const stone = (x, y, z, width, height, depth, turn) =>
    model.at({ x, y, z, rz: turn, ry: turn * 1.6 }, () =>
      model.melt(0, () => {
        model.box(0, 0, 0, width, height, depth, ice, { round: 2.4, rough: 1.6, roughSize: 9 });
        // Cut corners look like split ice.
        for (const side of [-1, 1]) {
          model.at(
            { x: side * width * 0.52, y: height * 0.5, z: depth * 0.5, rz: 45, ry: 45 },
            () => model.box(0, 0, 0, width * 0.3, width * 0.3, width * 0.5, ice, { isCut: true }),
          );
        }
      }),
    );
  const addSpikes = (spikes) => {
    for (const [x, y, z, lean, size] of spikes) {
      model.at({ x, y, z, rz: lean }, () =>
        model.cone(0, 0, 0, size * 0.3, 0, size, m.ice, { sides: 5, round: 0.2 }),
      );
    }
  };
  model.at({ x: -4, ry: 34, s: 0.98 }, () =>
    addGiant(model, walk, GAITS['ice-golem'], {
      stone,
      joint: core,
      decorateArm: (side) => {
        addSpikes([
          [side * 44, 106, 0, side * -8, 30],
          [side * 56, 103, -4, side * -30, 26],
          [side * 50, 104, 11, side * -20, 20],
          [side * 68, 72, 6, side * -70, 15],
        ]);
        model.ball(side * 47, 109, -2, [15, 4, 15], m.snow, { rough: 3, roughSize: 6 });
      },
      decorate: () => {
        // The cold heart shows through a crack in the chest.
        model.at({ x: 0, y: 82, z: 20, rz: 45 }, () => model.box(0, 0, 0, 15, 15, 5, core));
        model.ball(0, 82, 22, [6, 6, 4], blueEye);
        model.ball(0, 103, -8, [26, 5, 14], m.snow, { rough: 4, roughSize: 7 });
        addSpikes([
          [-14, 100, -16, 16, 30],
          [12, 100, -16, -14, 34],
          [0, 102, -18, 0, 40],
        ]);
      },
      head: () => {
        stone(0, 6, 0, 36, 32, 32, 3);
        stone(0, -8, 5, 30, 11, 30, -2);
        model.box(0, 15, 14, 36, 7, 9, ice, { round: 1.6 });
        for (const side of [-1, 1]) {
          model.ball(side * 8.6, 8, 16, [6, 4.4, 3], m.void);
          model.ball(side * 8.6, 8, 18, [4.4, 3, 2.4], blueEye);
          model.at({ x: side * 6, y: -2, z: 18, rx: 180 }, () =>
            model.cone(0, 0, 0, 2.4, 0, 9, m.snow, { round: 0 }),
          );
        }
        addSpikes([
          [-10, 19, 0, 20, 18],
          [0, 20, -2, 0, 24],
          [10, 19, 0, -20, 18],
        ]);
      },
    }),
  );
}

function buildMagmaBrute(model, walk) {
  const basalt = material('#3B3034', { pattern: mottled(8, 0.7, 2.6), shine: 0.25, gloss: 14 });
  const stone = (x, y, z, width, height, depth, turn) =>
    model.at({ x, y, z, rz: turn, ry: turn * 2 }, () =>
      model.ball(0, 0, 0, [width * 0.56, height * 0.6, depth * 0.56], basalt, {
        rough: 5,
        roughSize: 10,
      }),
    );
  const addCrack = (points, radius = 1.8) => {
    points.slice(1).forEach((point, index) => model.rod(points[index], point, radius, lava));
  };
  model.at({ x: -4, ry: 34, s: 1 }, () =>
    addGiant(model, walk, GAITS['magma-brute'], {
      stone,
      joint: lava,
      decorateArm: (side) => {
        addCrack([
          [side * 52, 54, 32],
          [side * 60, 47, 36],
          [side * 57, 38, 35],
        ]);
        for (const [x, y, z, lean] of [
          [45, 109, -2, -14],
          [57, 104, -2, -40],
        ]) {
          model.at({ x: side * x, y, z, rz: side * lean }, () =>
            model.cone(0, 0, 0, 7, 0, 22, basalt, { round: 0.4, rough: 1.4 }),
          );
        }
      },
      decorate: () => {
        addCrack([
          [-24, 94, 21],
          [-12, 84, 26],
          [-15, 73, 25],
          [0, 66, 24],
        ]);
        addCrack([
          [24, 90, 22],
          [11, 80, 26],
          [0, 66, 24],
        ]);
        model.ball(0, 82, 25, [8, 8, 4], flame);
        // Fire burns out of its back.
        model.melt(4, () => {
          for (const [x, height] of [
            [-20, 20],
            [-7, 30],
            [7, 26],
            [20, 18],
          ]) {
            model.rod([x, 98, -20], [x * 1.1, 104 + height, -24], 8, m.fire, { end: 1 });
          }
        });
      },
      head: () => {
        model.ball(0, 3, 0, [22, 19, 20], basalt, { rough: 4, roughSize: 8 });
        model.box(0, -9, 8, 32, 13, 24, basalt, { round: 5, rough: 2 });
        model.rod([-16, 11, 15], [0, 7, 21], 4.6, basalt);
        model.rod([16, 11, 15], [0, 7, 21], 4.6, basalt);
        model.ball(0, -5, 18, [12, 3.4, 5], lava);
        for (const side of [-1, 1]) {
          model.ball(side * 8.6, 4, 18, [4.8, 3.2, 3], flame);
          model.cone(side * 7, -9, 20, 2.6, 0, 9, basalt, { round: 0 });
          model.rod([side * 17, 10, 0], [side * 32, 17, 2], 7, basalt, { end: 5 });
          model.rod([side * 32, 17, 2], [side * 36, 35, 8], 5, basalt, { end: 0.8 });
        }
      },
    }),
  );
}

function buildFireImp(model, walk) {
  const gait = GAITS['fire-imp'];
  const skin = hide('#B8321A', '#F0702C');
  const shade = hide('#7A1C10', '#94301A');
  const flicker = walk === null ? 0 : Math.sin(walk * FULL_TURN * 2) * 3;
  model.at({ ry: TURN, s: 1.12 }, () => {
    for (const side of [-1, 1]) {
      const step = getStep(walk, side, gait);
      const knee = [side * 12, 24 + step.lift * 0.6, step.z * 0.4 + 8 + step.lift * 0.4];
      model.melt(3, () => {
        model.rod([side * 9, 40 + getBob(walk, gait.bob), 0], knee, 8, skin, { end: 6 });
        model.rod(knee, [side * 11, 13 + step.lift, step.z - 4], 5.6, skin, { end: 4.4 });
        model.rod(
          [side * 11, 13 + step.lift, step.z - 4],
          [side * 11, 6 + step.lift, step.z],
          4.4,
          skin,
        );
      });
      moveFoot(model, step, () =>
        model.box(side * 11, 5, step.z + 3, 11, 10, 15, m.black, { round: 3 }),
      );
    }
    sway(model, walk, gait, () => {
      model.melt(5, () => {
        model.ball(0, 60, 0, [18, 16, 14], skin);
        model.ball(0, 46, 0, [14, 13, 12], skin);
      });
      addTatters(model, 43, 13, 15, m.leather, 8);
      addBelt(model, 43, 14.6, 13);
      // Embers glow under the skin.
      model.ball(0, 59, 12, [6, 6, 3], lava);
      for (const side of [-1, 1]) {
        model.rod([side * 4, 62, 13], [side * 12, 67, 9], 1.2, lava, { end: 0.5 });
        model.rod([side * 4, 56, 13], [side * 10, 50, 9], 1.2, lava, { end: 0.5 });
      }
      model.melt(3, () => {
        model.rod([0, 42, -10], [-12, 34, -26], 4, skin, { end: 3 });
        model.rod([-12, 34, -26], [-28, 44, -32], 3, skin, { end: 2 });
      });
      model.at({ x: -29, y: 45, z: -32, rz: 50 }, () =>
        model.cone(0, -2, 0, 7, 0, 14, shade, { sides: 4 }),
      );
      swingArm(model, walk, -1, [-18, 66, 0], 26, () => {
        model.rod([-17, 66, 0], [-27, 53, 4], 5.6, skin, { end: 4.6 });
        model.rod([-27, 53, 4], [-29, 44, 15], 4.6, skin, { end: 4 });
        addFist(model, [-29, 42, 18], 5, skin);
        model.ring(-28, 49, 9, 5.6, 1.8, m.darkSteel);
      });
      // It carries a ball of fire, ready to throw.
      swingArm(model, walk, 1, [18, 66, 0], 10, () => {
        model.rod([17, 66, 0], [32, 60, 6], 5.6, skin, { end: 4.6 });
        model.rod([32, 60, 6], [36, 74, 14], 4.6, skin, { end: 4 });
        model.ball(36, 77, 15, 5.4, skin);
        model.melt(4, () => {
          model.ball(37, 90, 17, 10, m.fire);
          model.rod([37, 92, 17], [34 + flicker, 113, 13], 7, m.fire, { end: 0.8 });
          model.rod([41, 92, 17], [45 - flicker, 106, 15], 5, m.fire, { end: 0.6 });
        });
        model.ball(37, 89, 24, 5.6, flame);
      });
    });
    sway(model, walk, { bob: gait.bob, roll: 3 }, () => {
      model.melt(4, () => {
        model.ball(0, 92, 0, [23, 20, 20], skin);
        model.box(0, 80, 10, 24, 13, 18, skin, { round: 6 });
        for (const side of [-1, 1]) {
          model.rod([side * 18, 90, 0], [side * 42, 97, -8], 7, skin, { end: 1 });
        }
      });
      for (const side of [-1, 1]) {
        model.rod([side * 12, 106, 5], [side * 20, 120, 4], 5.4, m.black, { end: 3.8 });
        model.rod([side * 20, 120, 4], [side * 17, 134, 12], 3.8, m.black, { end: 0.6 });
      }
      model.melt(4, () => {
        for (const [x, z, height] of [
          [0, -2, 34],
          [-8, -4, 25],
          [8, -4, 27],
          [0, 7, 21],
        ]) {
          model.rod([x, 106, z], [x * 1.3 + flicker, 108 + height, z - 7], 7, m.fire, { end: 0.7 });
        }
      });
      model.ball(0, 86, 21, [4, 3, 4], shade);
      addEyes(model, { y: 93, z: 16, apart: 9.6, radius: 6, surface: yellowEye, lid: shade });
      model.ball(0, 77, 18, [11, 4, 5], m.void);
      for (const x of [-7, -2.4, 2.4, 7]) {
        model.at({ x, y: 80.4, z: 22 - x * x * 0.04, rx: 180 }, () =>
          model.cone(0, 0, 0, 1.8, 0, 5.4, m.bone, { round: 0 }),
        );
      }
    });
  });
}

/** One wing, folded out to the side. `beat` runs from -1 (down) to 1 (up). */
function addWing(model, side, { at, reach, lift, beat, bone, skin, claw }) {
  const [x, y, z] = at;
  model.at({ x: side * x, y, z, rz: side * (lift + beat * 26), ry: side * -16 }, () => {
    const wrist = [side * reach * 0.5, reach * 0.36, 0];
    model.rod([0, 0, 0], wrist, reach * 0.066, bone, { end: reach * 0.05 });
    model.rod(wrist, [side * reach, reach * 0.1, 0], reach * 0.05, bone, { end: 0.9 });
    model.ball(...wrist, reach * 0.066, bone);
    model.rod(wrist, [side * reach * 0.54, reach * 0.56, 3], reach * 0.03, claw, { end: 0.4 });
    for (const [across, down, length] of [
      [0.2, 0, 0.6],
      [0.42, 0.04, 0.74],
      [0.62, 0.03, 0.66],
      [0.81, 0.02, 0.46],
    ]) {
      model.at({ x: side * reach * across, y: reach * down, rz: side * (across - 0.5) * 30 }, () =>
        model.ball(0, 0, 0, [reach * 0.15, reach * length * 0.56, 2], skin),
      );
    }
    for (const [across, down] of [
      [0.14, -0.33],
      [0.38, -0.4],
      [0.66, -0.35],
      [0.88, -0.2],
    ]) {
      model.rod(wrist, [side * reach * across, reach * down, 1.6], reach * 0.03, bone, {
        end: 0.7,
      });
    }
  });
}

function buildFrostWyvern(model, walk) {
  const beat = walk === null ? 0 : Math.sin(walk * FULL_TURN);
  const scale = hide('#3D7FB0', '#A9DDF2');
  const shade = hide('#28557C', '#3A6F99');
  const belly = material('#DCEFF7', { pattern: mottled(6, 0.3, 0.6), shine: 0.3 });
  const membrane = material('#8CC8E8', {
    pattern: mottled(9, 0.5, 0.9),
    shine: 0.4,
    tip: '#E4F7FF',
    tipAt: [-10, 24],
  });
  model.at({ x: -9, y: 36 - beat * 5, ry: 40, s: 1.04 }, () => {
    for (const side of [-1, 1]) {
      const at = [10, 58, -4];
      addWing(model, side, {
        at,
        reach: 76,
        lift: 20,
        beat,
        bone: scale,
        skin: membrane,
        claw: m.ice,
      });
    }
    model.melt(6, () => {
      model.ball(0, 48, 2, [17, 18, 22], scale);
      model.ball(0, 42, -18, [12, 12, 17], scale);
      model.rod([0, 56, 16], [0, 74, 32], 11, scale, { end: 8.6 });
      model.rod([0, 74, 32], [0, 90, 36], 8.6, scale, { end: 9 });
    });
    for (const [y, z, width] of [
      [38, 16, 11],
      [47, 22, 11],
      [57, 27, 9.4],
      [67, 35, 7.6],
    ]) {
      model.ball(0, y, z, [width, 5, 5], belly);
    }
    // The tail swings after the wings.
    turnAround(model, [0, 40, -32], { ry: beat * 10, rx: beat * 8 }, () => {
      model.rod([0, 40, -30], [-6, 30, -54], 8, scale, { end: 5 });
      model.rod([-6, 30, -54], [-18, 32, -74], 5, scale, { end: 1.6 });
      for (const [x, y, z, lean] of [
        [-15, 33, -70, 50],
        [-19, 33, -75, 10],
        [-21, 31, -73, 100],
      ]) {
        model.at({ x, y, z, rz: lean }, () =>
          model.cone(0, 0, 0, 3.6, 0, 16, m.ice, { sides: 5, round: 0.2 }),
        );
      }
    });
    for (const [y, z, size] of [
      [92, 28, 14],
      [80, 23, 13],
      [70, 13, 13],
      [66, 0, 13],
      [59, -13, 11],
      [52, -25, 9],
    ]) {
      model.at({ y, z, rx: -34 }, () =>
        model.cone(0, 0, 0, 3.8, 0, size, m.ice, { sides: 5, round: 0.2 }),
      );
    }
    for (const side of [-1, 1]) {
      turnAround(model, [side * 10, 36, -10], { rx: beat * 9 }, () => {
        model.rod([side * 10, 36, -10], [side * 14, 22, -2], 7, scale, { end: 5 });
        model.rod([side * 14, 22, -2], [side * 13, 11, -9], 4.4, scale, { end: 3.4 });
        for (const toe of [-1, 0, 1]) {
          model.rod([side * 13, 11, -8], [side * 13 + toe * 5, 3, 1], 2.4, m.ice, { end: 0.4 });
        }
      });
    }
    model.at({ y: 94, z: 38 }, () => {
      model.melt(4, () => {
        model.ball(0, 0, 0, [15, 13, 15], scale);
        model.rod([0, -2, 8], [0, -6, 28], 9, scale, { end: 6 });
      });
      model.rod([0, -11, 8], [0, -14, 24], 5, belly, { end: 3.4 });
      model.ball(0, -10, 18, [6, 1.8, 10], m.void);
      for (const side of [-1, 1]) {
        model.ball(side * 3, -3, 32, 1.1, m.void);
        for (const z of [16, 21, 26]) {
          model.at({ x: side * 4.6, y: -8, z, rx: 180 }, () =>
            model.cone(0, 0, 0, 1.3, 0, 5, m.bone, { round: 0 }),
          );
        }
        model.rod([side * 8, 8, -4], [side * 17, 20, -20], 4.4, m.ice, { end: 0.6 });
        model.rod([side * 12, 0, -4], [side * 24, 4, -14], 3.6, shade, { end: 0.5 });
      }
      addEyes(model, { y: 3, z: 10, apart: 8, radius: 4, surface: blueEye, lid: shade });
    });
  });
}

function buildDragon(model, walk) {
  const gait = GAITS.dragon;
  const beat = walk === null ? 0 : Math.sin(walk * FULL_TURN) * 0.3;
  const scale = hide('#8E1F1A', '#D8482A');
  const shade = hide('#54100F', '#701A14');
  const belly = material('#E0A24A', { pattern: mottled(6, 0.35, 0.8), shine: 0.35 });
  const membrane = material('#C2502A', {
    pattern: mottled(9, 0.6, 0.9),
    shine: 0.2,
    tip: '#6E1A18',
    tipAt: [6, -24],
  });
  model.at({ x: -6, ry: 46, s: 1.04 }, () => {
    for (const side of [-1, 1]) {
      const at = [13, 84, -10];
      addWing(model, side, {
        at,
        reach: 84,
        lift: 34,
        beat,
        bone: shade,
        skin: membrane,
        claw: m.bone,
      });
    }
    addFourLegs(model, {
      walk,
      gait,
      surface: scale,
      claw: m.bone,
      shape: [
        { x: 23, z: 20, hip: 56, radius: 12, bend: 5 },
        { x: 25, z: -28, hip: 52, radius: 15, bend: 6 },
      ],
    });
    sway(model, walk, gait, () => {
      model.melt(8, () => {
        model.ball(0, 64, 12, [27, 27, 26], scale);
        model.ball(0, 60, -10, [26, 25, 28], scale);
        model.ball(0, 54, -32, [22, 21, 20], scale);
        model.rod([0, 76, 26], [0, 104, 40], 17, scale, { end: 12 });
        model.rod([0, 104, 40], [0, 126, 38], 12, scale, { end: 12 });
      });
      // Broad scales from the throat to the belly.
      for (const [y, z, width] of [
        [46, 30, 16],
        [56, 37, 17],
        [67, 41, 16],
        [78, 44, 14],
        [89, 48, 12],
        [100, 51, 10],
        [111, 51, 9],
      ]) {
        model.ball(0, y, z, [width, 6.4, 5], belly);
      }
      const wag = walk === null ? 0 : Math.sin(walk * FULL_TURN) * 9;
      turnAround(model, [0, 50, -46], { ry: wag }, () => {
        model.melt(5, () => {
          model.rod([0, 50, -42], [-14, 28, -64], 14, scale, { end: 9 });
          model.rod([-14, 28, -64], [-31, 18, -63], 9, scale, { end: 5 });
          model.rod([-31, 18, -63], [-45, 25, -55], 5, scale, { end: 2.4 });
        });
        model.at({ x: -47, y: 26, z: -54, rz: 64 }, () =>
          model.cone(0, -4, 0, 9, 0, 20, shade, { sides: 4, round: 0.4 }),
        );
      });
      for (const [y, z, size] of [
        [134, 28, 15],
        [120, 25, 16],
        [106, 24, 17],
        [95, 12, 18],
        [90, -2, 19],
        [85, -16, 18],
        [78, -31, 16],
        [68, -45, 13],
      ]) {
        model.at({ y, z, rx: -32 }, () =>
          model.cone(0, 0, 0, 5.4, 0, size, m.bone, { round: 0.3 }),
        );
      }
      model.at({ y: 130, z: 44, s: 1.12 }, () => {
        model.melt(5, () => {
          model.ball(0, 0, 0, [18, 15, 17], scale);
          model.box(0, -4, 22, 21, 13, 30, scale, { round: 6 });
          model.rod([-10, 8, 12], [-5, 4, 28], 4.4, scale);
          model.rod([10, 8, 12], [5, 4, 28], 4.4, scale);
        });
        // Fire glows in its open mouth.
        model.at({ y: -13, z: 6, rx: 13 }, () => {
          model.box(0, -3, 13, 17, 6, 29, shade, { round: 3 });
          for (const side of [-1, 1]) {
            for (const z of [12, 19, 25]) {
              model.cone(side * 6.4, 0, z, 1.7, 0, 5.4, m.bone, { round: 0 });
            }
          }
        });
        model.ball(0, -11, 17, [7, 3, 13], lava);
        for (const side of [-1, 1]) {
          for (const z of [18, 25, 32]) {
            model.at({ x: side * 8, y: -9, z, rx: 180 }, () =>
              model.cone(0, 0, 0, 2, 0, 7, m.bone, { round: 0 }),
            );
          }
          model.ball(side * 5, 1.6, 36, [2, 1.6, 1.6], lava);
          model.rod([side * 10, 9, -6], [side * 20, 21, -22], 6, m.bone, { end: 3.6 });
          model.rod([side * 20, 21, -22], [side * 22, 34, -30], 3.6, m.bone, { end: 0.7 });
          model.rod([side * 15, -2, -6], [side * 28, 0, -18], 4, shade, { end: 0.7 });
          model.rod([side * 13, -9, -2], [side * 23, -13, -12], 3.2, shade, { end: 0.6 });
        }
        addEyes(model, { y: 4, z: 13, apart: 11, radius: 4.8, surface: yellowEye, lid: shade });
      });
    });
  });
}

/** By enemy ID. Each takes the share of its walk or wing beat, or null when it stands still. */
module.exports = {
  jackal: buildJackal,
  'sand-raider': buildSandRaider,
  burrower: buildBurrower,
  'ice-golem': buildIceGolem,
  'frost-wyvern': buildFrostWyvern,
  'fire-imp': buildFireImp,
  'magma-brute': buildMagmaBrute,
  dragon: buildDragon,
};
