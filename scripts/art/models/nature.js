/** Rocks and pines, which look different in every world. */
const m = require('../materials');
const { createRandom } = require('../random');
const { material, patterns } = require('../sculpt');
const { around } = require('./parts');

const { mottled } = patterns;

// ---------- pines

const PINE = {
  needles: [
    ['#1B4631', '#3C7A41'],
    ['#235239', '#5B9A4E'],
  ],
  /** Where the lighter color starts, as a share of the bough. */
  tipStart: 0.35,
};

/** Tiers of hanging boughs. `look` gives the needles other colors, such as snow on their ends. */
function addPine(model, random, look = PINE) {
  const [dark, light] = look.needles;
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
      m.leaves(...dark, [reach * look.tipStart, reach]),
      m.leaves(...light, [reach * look.tipStart, reach]),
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
  model.cone(0, 126, 0, 8, 0, 31, m.leaves(...light, [6, 26]), {
    rough: 5,
    roughSize: 3.6,
    round: 0.5,
  });
}

// ---------- rocks

const rockTones = ['#8D8A84', '#7D7B78', '#9A958B', '#858179'].map((color) =>
  material(color, { pattern: mottled(8, 0.5, 2) }),
);

/** What lies on top of a rock: its surface, its thickness, and spots of [x, z, size]. */
const MOSS = {
  surface: m.leaves('#436B25', '#7FA83C', [-3, 5]),
  thickness: 3.6,
  spots: [
    [-0.12, 0.02, 0.24],
    [0.12, 0.08, 0.17],
    [-0.02, 0.2, 0.13],
  ],
};

/** A boulder split into flat faces, each a slightly different gray. */
function addRock(
  model,
  { x = 0, y = 0, z = 0, width, height, depth, seed, tones = rockTones, cover = MOSS },
) {
  const random = createRandom(seed);
  const radii = [width * 0.62, height * 0.78, depth * 0.62];
  const middle = height * 0.35;
  const cut = (yaw, rise, share) => {
    const [a, b] = [(yaw * Math.PI) / 180, (rise * Math.PI) / 180];
    const direction = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
    const reach = Math.hypot(...direction.map((value, axis) => value * radii[axis])) * share;
    const surface = tones[Math.floor(random() * tones.length)];
    model.at({ ry: yaw }, () =>
      model.at({ rx: -rise }, () =>
        model.box(0, 0, reach + 60, 260, 260, 120, surface, { isCut: true, round: 0.4 }),
      ),
    );
  };
  model.at({ x, y: y + middle, z }, () => {
    model.melt(0, () => {
      model.ball(0, 0, 0, radii, tones[0]);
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
        model.box(0, 0, depth * 0.52, 1, height * 0.42, depth * 0.24, tones[1], {
          isCut: true,
          round: 0.3,
          rough: 3,
          roughSize: 5,
        }),
      );
    });
    if (!cover) return;
    const top = height * 0.6;
    for (const [dx, dz, size] of cover.spots) {
      model.ball(
        width * dx,
        top - Math.abs(dz) * height * 0.25,
        depth * dz,
        [width * size, cover.thickness, depth * size],
        cover.surface,
        { rough: 5, roughSize: 5 },
      );
    }
  });
}

function addPebbles(model, places, tones = rockTones) {
  places.forEach(([x, z, size], index) =>
    addRock(model, {
      x,
      z,
      width: size * 1.5,
      height: size,
      depth: size * 1.3,
      seed: 60 + index,
      tones,
      cover: null,
    }),
  );
}

module.exports = { addPebbles, addPine, addRock, rockTones };
