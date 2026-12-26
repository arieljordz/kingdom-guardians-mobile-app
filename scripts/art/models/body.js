/** Body parts and equipment that units share. */
const m = require('../materials');
const { material, patterns } = require('../sculpt');
const { getBob, getStep, moveFoot } = require('./walk');

/** How far units turn away from the player, in degrees. */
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

module.exports = {
  addBareFoot,
  addBelt,
  addCrudeSword,
  addEyes,
  addFist,
  addLegs,
  addPouch,
  addRoundShield,
  addTatters,
  addWraps,
  hide,
  refit,
  TURN,
};
