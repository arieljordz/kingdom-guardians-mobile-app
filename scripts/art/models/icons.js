const m = require('../materials');
const { material } = require('../sculpt');

/** Icons are seen almost from the front and stay readable at 20 points. */
const ICON = {
  width: 96,
  height: 96,
  ground: [48, 48],
  pitch: 8,
  hasShadow: false,
  isOpen: true,
};

const heartRed = material('#D3202B', { shine: 0.9, gloss: 22 });
const brightGold = material('#E09A1C', { shine: 0.9, gloss: 22, metal: 0.6 });

/** A flat shape that narrows to a point at the bottom. */
function addShield(model, size, depth, surface) {
  model.box(0, 0, 0, size * 1.7, size * 2, depth, surface, {
    round: 3,
    warp: (x, y, z) => {
      const share = y < 0 ? Math.sqrt(Math.max(1 - (y / size) ** 2, 0)) + 0.03 : 1;
      return [x / share, y, z + x * x * 0.006];
    },
    warpReach: 6,
  });
}

function buildEmblemShield(model, size) {
  addShield(model, size, 8, m.steel);
  model.at({ z: 3 }, () => addShield(model, size * 0.84, 8, m.blue));
  model.box(0, 2, 7, size * 0.2, size * 1.1, 4, brightGold);
  model.box(0, size * 0.24, 7, size * 0.85, size * 0.2, 4, brightGold);
}

function addSword(model, length) {
  model.box(0, length * 0.5 + 6, 0, 9, length, 4, m.steel, { round: 1 });
  model.cone(0, length + 5, 0, 5.6, 0, 9, m.steel, { sides: 4, round: 0 });
  model.rod([-13, 4, 0], [13, 4, 0], 3.8, brightGold);
  model.rod([0, 2, 0], [0, -12, 0], 3.2, m.leather);
  model.ball(0, -15, 0, 5, brightGold);
}

function addCrown(model) {
  model.melt(0, () => {
    model.cone(0, -20, 0, 31, 36, 26, brightGold);
    model.cone(0, -14, 0, 28, 33, 40, m.void, { isCut: true });
  });
  model.ring(0, -17, 0, 32, 4, brightGold);
  for (let point = 0; point < 5; point++) {
    model.at({ ry: point * 72 }, () => {
      model.cone(0, 2, 33, 11, 1.5, 25, brightGold, { sides: 4 });
      model.ball(0, 30, 33, 5, brightGold);
      model.ball(0, -6, 34, [5, 6, 4], heartRed);
    });
  }
}

const ICONS = {
  gold(model) {
    model.at({ rx: 82, rz: -14 }, () => {
      model.cone(0, -6, 0, 38, 38, 12, brightGold, { round: 3 });
      model.ring(0, 6, 0, 32, 4, brightGold);
      model.at({ y: 6, rx: -90 }, () => {
        model.box(0, -9, 0, 28, 7, 6, m.gold);
        for (const x of [-11, 0, 11]) {
          model.cone(x, -6, 0, 6, 1, x === 0 ? 24 : 18, m.gold, { sides: 4 });
        }
      });
    });
  },
  lives(model) {
    model.melt(9, () => {
      for (const side of [-1, 1]) {
        model.rod([side * 17, 12, 0], [0, -29, 0], 20, heartRed, { end: 5 });
      }
    });
  },
  wave(model) {
    for (const side of [-1, 1]) {
      model.at({ x: side * 23, y: -26, z: side * 4, rz: side * 40 }, () => addSword(model, 58));
    }
  },
  enemies(model) {
    model.at({ ry: 18, y: 6 }, () => {
      model.melt(4, () => {
        model.ball(0, 4, 0, [34, 31, 32], m.bone);
        model.box(0, -24, 10, 34, 24, 26, m.bone, { round: 8 });
        for (const side of [-1, 1]) {
          model.ball(side * 14, 0, 28, [11, 11, 12], m.void, { isCut: true });
        }
      });
      for (const side of [-1, 1]) model.ball(side * 14, 0, 22, [10, 10, 6], m.void);
      model.cone(0, -16, 31, 5, 0, 9, m.void, { round: 0 });
      for (const x of [-10, 0, 10]) model.box(x, -31, 22, 2.6, 12, 4, m.void);
    });
  },
  'shield-wall'(model) {
    for (const side of [-1, 1]) {
      model.at({ x: side * 21, y: 3, z: -14, ry: side * 24, s: 0.8 }, () =>
        buildEmblemShield(model, 38),
      );
    }
    model.at({ y: -2 }, () => buildEmblemShield(model, 39));
  },
  rally(model) {
    model.rod([-24, -42, 0], [-10, 38, 0], 4, m.beam);
    model.ball(-9, 42, 0, 6, brightGold);
    model.at({ x: 16, y: 12, rz: -10 }, () =>
      model.box(0, 0, 0, 54, 38, 5, m.red, {
        round: 1.5,
        warp: (x, y, z) => [x, y + Math.sin(x * 0.11) * 4, z + Math.sin(x * 0.13) * 5],
        warpReach: 12,
      }),
    );
    model.at({ x: 15, y: 11, z: 6, s: 0.42, rz: -10 }, () => addCrown(model));
  },
  crown(model) {
    model.at({ rx: 12, y: -4 }, () => addCrown(model));
  },
  star(model) {
    model.at({ rz: 0 }, () => {
      for (let point = 0; point < 5; point++) {
        model.at({ rz: point * 72 }, () =>
          model.cone(0, 0, 0, 21, 0.5, 43, brightGold, {
            sides: 4,
            warp: (x, y, z) => [x, y, z * 1.9],
            stretch: 1.9,
          }),
        );
      }
    });
  },
  lock(model) {
    model.at({ y: 6, rx: 90 }, () => model.ring(0, 0, 0, 18, 5.5, m.steel));
    model.box(0, -18, 0, 56, 42, 22, brightGold, { round: 6 });
    model.ball(0, -13, 12, [6.5, 6.5, 4], m.void);
    model.box(0, -23, 12, 6, 16, 6, m.void);
  },
};

module.exports = [
  ...Object.entries(ICONS).map(([id, build]) => ({ file: `icons/${id}.png`, ...ICON, build })),
  {
    file: 'ui/emblem.png',
    width: 220,
    height: 150,
    pixelWidth: 330,
    ground: [110, 88],
    pitch: 8,
    hasShadow: false,
    isOpen: true,
    build(model) {
      for (const side of [-1, 1]) {
        model.at({ x: side * 16, y: -30, z: -14, rz: side * -50, s: 1.25 }, () =>
          addSword(model, 78),
        );
      }
      model.at({ y: -8 }, () => buildEmblemShield(model, 48));
      model.at({ y: 38, z: 6, rx: 10, s: 0.92 }, () => addCrown(model));
    },
  },
];
