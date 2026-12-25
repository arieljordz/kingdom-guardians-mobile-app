/** Building parts that towers and scenery share. */
const m = require('../materials');
const { createRandom } = require('../random');

/** Repeats a part in a circle. Inside, z points away from the middle. */
function around(model, count, draw, offset = 0) {
  for (let index = 0; index < count; index++) {
    model.at({ ry: ((index + offset) / count) * 360 }, () => draw(index));
  }
}

/** A ring of separate stones with uneven tops. */
function addStoneRing(model, { y, radius, count, height, depth, seed, surfaces = m.blocks }) {
  const random = createRandom(seed);
  const width = ((Math.PI * 2 * radius) / count) * 0.96;
  around(model, count, () => {
    const tall = height + random() * 2.6;
    const surface = surfaces[Math.floor(random() * surfaces.length)];
    model.at({ y: y + tall / 2, z: radius - depth / 2, ry: random() * 5 - 2.5 }, () =>
      model.box(0, 0, 0, width, tall, depth, surface, { round: 3 }),
    );
  });
}

function addGrass(model, x, z, size = 1) {
  model.at({ x, z, s: size }, () => {
    for (const [offset, lean, height] of [
      [-5, 26, 9],
      [-2, 8, 14],
      [2, -10, 12],
      [6, -28, 8],
    ]) {
      model.at({ x: offset, rz: lean }, () =>
        model.cone(0, 0, 0, 2.4, 0, height, m.grass, { round: 0.3 }),
      );
    }
  });
}

/** Stones in a half circle above an opening, with a pillar on both sides. */
function addArch(model, width, height, surface = m.paleStone(null)) {
  const radius = width / 2 + 2.5;
  for (const side of [-1, 1]) {
    model.box(side * radius, height / 2, 0, 5.5, height, 7, surface, { round: 1.4 });
  }
  for (let stone = 0; stone < 5; stone++) {
    const angle = -72 + stone * 36;
    model.at({ y: height, rz: -angle }, () =>
      model.box(0, radius + 0.5, 0, 8, stone === 2 ? 9 : 6.5, 7.5, surface, { round: 1.4 }),
    );
  }
}

/** An arched window with light behind it. */
function addWindow(model, y, z, size = 1) {
  model.at({ y, z, s: size, rx: -7 }, () => {
    model.box(0, 6, 0, 9, 13, 4, m.window, { round: 1 });
    model.at({ y: 12, rx: 90 }, () => model.cone(0, -2, 0, 4.5, 4.5, 4, m.window));
    addArch(model, 8.5, 12);
    model.box(0, -1.5, 1, 19, 4, 9, m.paleStone(null), { round: 1.4 });
  });
}

/** Cloth with folds, a gold hem and a gold sign, hanging from a pole. */
function addBanner(model, y, z, size, cloth = m.blue) {
  const folds = {
    round: 1,
    warp: (x, py, pz) => [x, py, pz + Math.sin(x * 0.55 + py * 0.05) * 1.3],
    warpReach: 2,
    stretch: 1.3,
  };
  model.at({ y, z, s: size, rx: -4 }, () => {
    model.box(0, 0, 0, 25, 30, 2.6, cloth, folds);
    for (const side of [-1, 1]) {
      model.at({ x: side * 6.2, y: -15, rz: 45 }, () =>
        model.box(0, 0, 0, 8.8, 8.8, 2.4, cloth, { round: 0.6 }),
      );
      model.box(side * 11.4, 0, 0.6, 2, 30, 3, m.gold, folds);
      model.ball(side * 17, 16, 0, 3, m.gold);
    }
    model.rod([-16, 16, 0], [16, 16, 0], 2.2, m.darkWood);
    // A sword.
    model.at({ y: 1, z: 2.4 }, () => {
      model.box(0, 0, 0, 2.6, 18, 2, m.gold, { round: 0.6 });
      model.box(0, 4, 0, 10, 2.6, 2, m.gold, { round: 0.6 });
      model.at({ rz: 45, y: 9 }, () => model.box(0, 0, 0, 4.4, 4.4, 2, m.gold, { round: 0.6 }));
    });
  });
}

function addLantern(model, x, y, z) {
  model.at({ x, y, z }, () => {
    model.rod([0, 6, -8], [0, 8, 0], 1.3, m.darkSteel);
    model.box(0, 0, 0, 5, 7, 5, m.ember, { round: 1 });
    model.cone(0, 3.5, 0, 5, 1, 4, m.darkSteel, { sides: 4, round: 0.4 });
    model.box(0, -4, 0, 7, 1.8, 7, m.darkSteel, { round: 0.5 });
  });
}

/** Nail heads along a round band. */
function addRivets(model, y, radius, count, surface, size = 1.7) {
  around(model, count, () => model.ball(0, y, radius, size, surface));
}

module.exports = {
  around,
  addStoneRing,
  addGrass,
  addArch,
  addWindow,
  addBanner,
  addLantern,
  addRivets,
};
