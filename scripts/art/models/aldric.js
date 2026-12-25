/** Sir Aldric's head, and the armor around it in his portrait. */
const m = require('../materials');
const { createRandom } = require('../random');
const { material, patterns } = require('../sculpt');

const { mottled } = patterns;
const skin = material('#E3A274', { shine: 0.22, gloss: 10, soft: 1 });
const skinShade = material('#B06A45', { shine: 0.1, soft: 1 });
const lips = material('#B4694F', { shine: 0.25, soft: 0.8 });
const mouth = material('#5E2A20');
const eyeWhite = material('#F1ECE4', { shine: 0.4 });
const iris = material('#2F78D6', { shine: 0.8 });
const brow = material('#7A4714', { pattern: patterns.bark(1.4), shine: 0.15 });
const hairDark = material('#95601C', { shine: 0.3 });
const hairMiddle = material('#BC7C26', { shine: 0.5, gloss: 14 });
const hairLight = material('#D49434', { shine: 0.6, gloss: 12 });
const plate = material('#2F62D0', { pattern: mottled(14, 0.18), shine: 0.7, gloss: 20 });
const trim = material('#D9962A', { shine: 0.9, gloss: 20, metal: 0.6 });

/** A point on a smooth curve through all points. */
function follow(points, share) {
  const at = share * (points.length - 1);
  const index = Math.min(Math.floor(at), points.length - 2);
  const t = at - index;
  const [a, b, c, d] = [-1, 0, 1, 2].map(
    (step) => points[Math.min(Math.max(index + step, 0), points.length - 1)],
  );
  return b.map((value, axis) => {
    const bend = 2 * a[axis] - 5 * value + 4 * c[axis] - d[axis];
    const twist = 3 * (value - c[axis]) + d[axis] - a[axis];
    return value + 0.5 * t * (c[axis] - a[axis] + t * (bend + t * twist));
  });
}

/** A lock of hair along a curve: full in the middle, pointed at the end. */
function addLock(model, points, radius, surface, parts = 18) {
  const thickness = (share) =>
    radius * (0.62 + 0.42 * Math.sin(share * 2.4)) * (1 - share ** 4 * 0.8);
  model.melt(0.15, () => {
    for (let part = 0; part < parts; part++) {
      const [from, to] = [part / parts, (part + 1) / parts];
      model.rod(follow(points, from), follow(points, to), thickness(from), surface, {
        end: thickness(to),
      });
    }
  });
}

function addFace(model) {
  model.melt(3.6, () => {
    model.ball(0, 8, -3, [17.4, 18.5, 19.4], skin);
    model.ball(0, 11, 5, [14.6, 11, 12.4], skin);
    model.ball(0, -8, 4, [13.6, 14, 13.4], skin);
    // A square jaw and chin, cheekbones and a heavy brow.
    for (const side of [-1, 1]) {
      model.rod([side * 13.4, -7, -1], [side * 11.6, -16, 4], 3.6, skin);
      model.rod([side * 11.6, -16, 4], [side * 4.4, -22.4, 11.6], 3.6, skin);
      model.ball(side * 9.6, -3.4, 11.4, [4.4, 2.6, 4.6], skin);
      model.rod([side * 2, 6.6, 17], [side * 11.6, 7.4, 13.4], 2.5, skin);
    }
    model.box(0, -22, 12.4, 12, 7.4, 7, skin, { round: 3.2 });
    model.ball(0, -13.4, 12.2, [9.4, 6, 5], skin);
    for (const side of [-1, 1]) {
      model.ball(side * 6.9, 1.6, 20, [4.4, 2.9, 4.2], skin, { isCut: true });
    }
  });
  // A strong, straight nose.
  model.melt(1.4, () => {
    model.rod([0, 6, 17.4], [0, -5.6, 22.6], 1.9, skin, { end: 2.3 });
    model.ball(0, -6.4, 22, [2.6, 2.2, 2.6], skin);
    for (const side of [-1, 1]) model.ball(side * 2.7, -7, 19.6, [1.8, 1.7, 2.4], skin);
    model.box(0, -3, 16.4, 5.4, 9, 6, skin, { round: 2 });
  });
  for (const side of [-1, 1]) {
    model.ball(side * 1.6, -8.5, 21, [0.8, 0.5, 0.9], mouth);
    // The eyes sit deep under the brows.
    model.ball(side * 6.9, 1.2, 13.8, [4.3, 3, 4], eyeWhite);
    model.ball(side * 6.6, 1.3, 16.5, [2.1, 2.3, 1.6], iris);
    model.ball(side * 6.6, 1.3, 17.6, [1.1, 1.3, 0.8], m.black);
    model.ball(side * 6.6 - 0.7, 2.1, 18.1, 0.5, eyeWhite);
    model.rod([side * 3, 1.8, 17.6], [side * 7, 3.4, 17.9], 1, mouth, { end: 1.1 });
    model.rod([side * 7, 3.4, 17.9], [side * 11.4, 1.6, 14.8], 1.1, mouth, { end: 0.5 });
    model.rod([side * 3.4, -0.7, 17.2], [side * 10.4, -0.4, 15.2], 0.9, skinShade);
    model.melt(1, () => {
      model.rod([side * 2.4, 4.4, 19.8], [side * 8.4, 7.4, 18.4], 1.5, brow, { end: 1.8 });
      model.rod([side * 8.4, 7.4, 18.4], [side * 13, 6.4, 14.4], 1.8, brow, { end: 0.9 });
    });
    model.melt(1.5, () => {
      model.ball(side * 17, -1, -2, [2.8, 6, 4.4], skin);
      model.ball(side * 16.4, -6, -1, [2.2, 2.6, 2.8], skin);
      model.ball(side * 19.6, -0.4, -1, [1.6, 3.6, 2.2], skinShade, { isCut: true });
    });
    // A firm mouth, turned down at the corners.
    model.rod([0, -13, 17.8], [side * 6.4, -14.3, 16.5], 0.65, mouth, { end: 0.4 });
    model.rod([0, -12.3, 17.3], [side * 5.4, -13.8, 16.4], 0.7, lips, { end: 0.4 });
    model.rod([0, -14.5, 17.4], [side * 4.8, -15, 16.6], 1.25, lips, { end: 0.6 });
  }
}

function addHair(model) {
  model.melt(3, () => {
    model.ball(0, 12, -5, [18, 16.4, 18.4], hairDark);
    model.ball(0, -2, -10, [16, 16, 11], hairDark);
  });
  const random = createRandom(6);
  const tones = [hairMiddle, hairLight, hairMiddle];
  // Swept from the forehead up and over to the back, in two layers.
  for (const [count, radius, rise] of [
    [9, 3.7, 0],
    [8, 2.7, 2.2],
  ]) {
    for (let index = 0; index < count; index++) {
      const across = (index / (count - 1)) * 2 - 1;
      const round = Math.sqrt(1 - across * across * 0.72);
      const x = across * 14.5;
      const [lift, slide] = [random() * 2.6, random() * 2];
      addLock(
        model,
        [
          [x + slide, 13 + 6.4 * round + lift, 5 + 10 * round],
          [x * 0.98 - 1.6, 19 + (8 + rise) * round + lift * 0.6, 3 + 9.6 * round],
          [x * 1.02 - 4.4 * round, 19.4 + (9.4 + rise) * round, -4],
          [x * 0.92 - 4 * round, 14 + 9 * round, -17],
          [x * 0.7 - 1, 7 + index * 0.4, -23.4],
        ],
        radius * (0.8 + 0.14 * round + random() * 0.24),
        tones[(index + (rise ? 2 : 0)) % tones.length],
      );
    }
  }
  // Loose locks fall to one side of the forehead.
  for (const [points, radius, surface] of [
    [
      [
        [-2, 24, 13],
        [6, 30, 16],
        [13, 26, 16],
        [15.6, 15, 12.6],
      ],
      3,
      hairLight,
    ],
    [
      [
        [-6, 23.4, 13],
        [1, 29, 17],
        [8.4, 26, 18.4],
        [12.4, 17, 16.6],
      ],
      2.5,
      hairMiddle,
    ],
    [
      [
        [3, 25, 10],
        [11, 29, 12],
        [16.4, 23, 11],
        [17, 12, 8],
      ],
      2.8,
      hairMiddle,
    ],
  ]) {
    addLock(model, points, radius, surface, 9);
  }
  for (const side of [-1, 1]) {
    // Combed back over the ears, with sideburns.
    for (const [y, surface] of [
      [18.4, hairMiddle],
      [15, hairLight],
      [11.6, hairMiddle],
      [8.4, hairDark],
    ]) {
      addLock(
        model,
        [
          [side * 13.4, y - 0.6, 8 - (18.4 - y) * 0.3],
          [side * 17, y + 1.4, 2],
          [side * 17.6, y - 1.6, -8],
          [side * 12, y - 9, -18],
        ],
        2.5,
        surface,
      );
    }
    model.ball(side * 14.3, 5, 2, [1.7, 11, 4], hairDark);
    for (const [z, surface] of [
      [-8, hairMiddle],
      [-13, hairDark],
    ]) {
      addLock(
        model,
        [
          [side * 17, 5, z],
          [side * 16.4, -5, z - 2],
          [side * 12.4, -17, z - 3],
        ],
        3,
        surface,
        8,
      );
    }
  }
}

/** The chin is 26 below the origin and the hair ends 32 above it. */
function addAldricHead(model) {
  addFace(model);
  addHair(model);
}

/** Blue plates with gold edges, a raised collar and the cape. The neck starts at the origin. */
function addPortraitArmor(model) {
  const flat = { warp: (x, y, z) => [x, y, z * 1.3], stretch: 1.3 };
  model.ball(0, -24, -2, [36, 25, 21], m.steel);
  model.cone(0, -14, 0, 32, 17, 15, plate, flat);
  model.ring(0, -13, 0, 32, 2.2, trim, flat);
  model.ring(0, -4, 0, 24.6, 1.2, trim, flat);
  // The collar stands up and opens at the throat.
  model.at({ y: -1, z: -1, rx: -7 }, () => {
    const addOpening = (surface) =>
      model.at({ z: 18, rz: 45 }, () => model.box(8, 8, 0, 16, 16, 30, surface, { isCut: true }));
    model.melt(0.8, () => {
      model.cone(0, 0, 0, 17.6, 17, 13, plate);
      model.cone(0, -2, 0, 14.4, 14.6, 30, m.darkBlue, { isCut: true });
      addOpening(plate);
    });
    model.melt(0.8, () => {
      model.ring(0, 13, 0, 15.8, 1.7, trim);
      addOpening(trim);
    });
    for (const side of [-1, 1]) {
      model.rod([side, 0.6, 18], [side * 12.4, 13, 10], 1.7, trim);
    }
  });
  model.at({ y: -11, z: 26, rz: 45 }, () => {
    model.box(0, 0, 0, 9, 9, 4, trim, { round: 1.4 });
    model.box(0, 0, 2, 4.6, 4.6, 2.6, m.blue, { round: 1 });
  });
  for (const side of [-1, 1]) {
    model.at({ x: side * 33, y: -12, rz: side * -24, s: 1.05 }, () => {
      model.ball(side * 3, -8, 0, [18, 18, 18], m.steel);
      model.ball(0, 0, 0, [20, 15, 20], plate);
      // Gold bands run over the shoulder from front to back.
      for (const [x, radius, width] of [
        [side * -11, 16.8, 2],
        [side * 9, 18, 2.3],
      ]) {
        model.at({ x, rz: 90 }, () =>
          model.ring(0, 0, 0, radius, width, trim, {
            warp: (px, y, z) => [px * 1.32, y, z],
            stretch: 1.32,
          }),
        );
      }
      model.at({ x: side * 9, y: -7, z: 19, rx: 78 }, () => {
        model.cone(0, -2, 0, 7.4, 6.6, 4, trim);
        model.ball(0, 2, 0, [4.6, 3.4, 4.6], m.blue);
      });
    });
  }
  // The cape is thrown over the shoulders.
  model.melt(5, () => {
    model.ball(-20, -4, -20, [28, 14, 13], m.blue);
    model.ball(20, -6, -20, [28, 13, 13], m.blue);
    model.ball(0, -30, -24, [50, 34, 11], m.blue);
  });
}

function buildPortrait(model) {
  model.at({ ry: 35, s: 1.78 }, () => {
    addPortraitArmor(model);
    model.rod([0, -8, -3], [0, 14, -2], 11.6, skin, { end: 10.6 });
    model.at({ y: 34, z: 2, rx: -4, s: 1.14 }, () => addAldricHead(model));
  });
}

module.exports = { addAldricHead, buildPortrait };
