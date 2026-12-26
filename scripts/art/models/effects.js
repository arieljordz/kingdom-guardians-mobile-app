/** Shots and hits. They have no shadow, because they are drawn in the air. */
const m = require('../materials');
const { material, patterns } = require('../sculpt');

const spark = material('#FFE08A', { glow: 1.5 });
const ember = material('#FF9A3C', { glow: 1.1 });
const FULL_TURN = Math.PI * 2;

/** Points right, so the game can turn it along its flight. */
function buildArrow(model) {
  model.rod([-38, 0, 0], [30, 0, 0], 2.3, m.wood);
  model.at({ x: 28, rz: -90 }, () => {
    model.cone(0, 0, 0, 6, 0, 16, m.steel, { sides: 4, round: 0.4 });
    model.ring(0, 0, 0, 2.6, 1.4, m.gold);
  });
  // Feathers around the shaft.
  for (const turn of [0, 90, 180, 270]) {
    model.at({ x: -30, rx: turn + 20 }, () =>
      model.at({ y: 4.4, rz: -16 }, () => model.box(0, 0, 0, 17, 7, 1.4, m.blue, { round: 0.6 })),
    );
  }
  model.ball(-39, 0, 0, 2.8, m.bone);
}

/** Sparks and splinters fly apart where an arrow lands. */
function buildArrowHit(model, share) {
  const rest = 1 - share;
  const core = 13 * rest ** 1.5;
  if (core > 1.5) model.ball(0, 0, 0, core, spark);
  for (let ray = 0; ray < 9; ray++) {
    const angle = (ray / 9) * FULL_TURN + 0.3;
    const reach = (ray % 2 ? 40 : 30) * (0.35 + 0.65 * Math.sqrt(share));
    const point = (distance) => [Math.cos(angle) * distance, Math.sin(angle) * distance, 0];
    const start = reach * (0.3 + share * 0.5);
    model.rod(point(start), point(reach), 3 * rest + 0.3, ray % 3 ? spark : ember, { end: 0.4 });
  }
  for (let splinter = 0; splinter < 4; splinter++) {
    const angle = (splinter / 4) * FULL_TURN + 0.9;
    const distance = 8 + 28 * share;
    const [x, y] = [Math.cos(angle) * distance, Math.sin(angle) * distance - share * 6];
    const [length, thickness] = [9 * (1 - share * 0.6), 2.6 * (1 - share * 0.5)];
    model.at({ x, y, z: 6, rz: splinter * 50 + share * 160 }, () =>
      model.box(0, 0, 0, length, thickness, 2.4, m.wood, { round: 0.6 }),
    );
  }
}

const { mottled } = patterns;
const violetSpark = material('#B48CFF', { glow: 1.5 });
const blueSpark = material('#5C8CFF', { glow: 1.3 });
const frostSpark = material('#CFF6FF', { glow: 1.2 });
const goldSpark = material('#FFD75E', { glow: 1.3 });
const darkSmoke = material('#8A7F76', { pattern: mottled(12, 0.25, 0.5), shine: 0 });
const dust = material('#DCC79F', { pattern: mottled(12, 0.2, 0.4), shine: 0 });
const crack = material('#2C1C11', { shine: 0 });
const earth = material('#5A3D25', { pattern: mottled(6, 0.6, 1.6) });

const polar = (angle, distance, z = 0) => [
  Math.cos(angle) * distance,
  Math.sin(angle) * distance,
  z,
];
/** Fast at first, like anything thrown outwards. */
const ease = (share) => 1 - (1 - share) ** 2.2;

/** Calls `draw(angle, index)` for places spread evenly around the middle. */
function spread(count, offset, draw) {
  for (let index = 0; index < count; index++) {
    draw((index / count) * FULL_TURN + offset, index);
  }
}

/** A circle that faces the viewer instead of lying on the ground. */
function addWave(model, radius, thickness, surface) {
  if (thickness < 0.3) return;
  model.at({ rx: 90 }, () => model.ring(0, 0, 0, radius, thickness, surface));
}

/** A twinkle with four points. */
function addStar(model, x, y, z, size, surface) {
  if (size < 0.8) return;
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1.4],
    [0, -1.4],
  ]) {
    model.rod([x, y, z], [x + dx * size, y + dy * size, z], size * 0.26, surface, { end: 0.2 });
  }
}

/** Shots point right, so the game can turn them along their flight. */
function buildMagicOrb(model) {
  model.ball(12, 0, 0, 12, m.magic);
  spread(3, 0.4, (angle, index) => {
    const [y, z] = [Math.sin(angle) * 8, Math.cos(angle) * 8];
    const surface = index % 2 ? violetSpark : m.violet;
    model.rod([10, y, z], [-24 - index * 4, y * 0.5, z], 5, surface, { end: 0.6 });
  });
  model.at({ x: 12, rx: 20, rz: 68 }, () => model.ring(0, 0, 0, 15.5, 1.1, violetSpark));
}

function buildCannonball(model) {
  model.ball(0, 0, 0, 13, m.darkSteel);
  model.at({ rz: 90 }, () => model.ring(0, 0, 0, 13, 1.1, m.iron));
  // The heat of the shot still glows behind it.
  for (const [y, reach] of [
    [-6, 21],
    [0, 26],
    [6, 21],
  ]) {
    model.rod([-10, y, -3], [-reach, y * 0.8, -3], 4, m.fire, { end: 0.6 });
  }
}

function buildIceShard(model) {
  for (const [turn, length] of [
    [-90, 32],
    [90, 24],
  ]) {
    model.at({ rz: turn }, () =>
      model.cone(0, 0, 0, 8, 0, length, m.ice, { sides: 6, round: 0.4 }),
    );
  }
  for (const side of [-1, 1]) {
    model.at({ x: -4, y: side * 5, rz: 90 - side * 24 }, () =>
      model.cone(0, 0, 0, 4, 0, 20, m.ice, { sides: 5, round: 0.3 }),
    );
  }
}

function buildMagicHit(model, share) {
  const rest = 1 - share;
  const core = 15 * rest ** 1.4;
  if (core > 1.5) model.ball(0, 0, 0, core, m.magic);
  addWave(model, 12 + 24 * ease(share), 2.6 * rest, violetSpark);
  spread(8, 0.2, (angle, index) => {
    // The sparks curl as they fly.
    const reach = (index % 2 ? 38 : 29) * (0.35 + 0.65 * ease(share));
    const surface = index % 2 ? violetSpark : blueSpark;
    model.rod(polar(angle, reach * 0.55, 4), polar(angle + 0.45, reach, 4), 0.6, surface, {
      end: 3.6 * rest + 0.3,
    });
  });
}

/** Effects with an area fill a circle of this radius, which the game scales to the real one. */
const AREA = 54;

function buildExplosion(model, share) {
  const rest = 1 - share;
  const reach = ease(share);
  addWave(model, 14 + (AREA - 14) * reach, 3 * rest, ember);
  if (share < 0.4) model.ball(0, 0, 0, 24 * (1 - share * 1.6), spark);
  // Puffs that melt together: fire inside, smoke outside, and only smoke in the end.
  const addCloud = (count, distance, size, z, surface) =>
    model.melt(7, () => {
      model.ball(0, share * 5, z - 4, size * 1.2, surface);
      spread(count, distance, (angle, index) => {
        const [x, y] = polar(angle, distance * (0.4 + 0.6 * reach));
        const own = size * (index % 2 ? 0.8 : 1);
        model.ball(x, y + share * 5, z, own, surface, { rough: 1.6, roughSize: 12 });
      });
    });
  if (share > 0.1) addCloud(9, 33, 15 * (1 - share * 0.35), -8, darkSmoke);
  if (share < 0.7) addCloud(7, 23, 15 * (1 - share * 1.1), 12, share < 0.3 ? ember : m.fire);
  spread(7, 0.8, (angle, index) => {
    const [x, y] = polar(angle, 10 + (AREA - 12) * reach);
    const size = 5 * rest + 1.5;
    model.at({ x, y, z: 22, rz: index * 40 + share * 200, rx: index * 30 }, () =>
      model.box(0, 0, 0, size * 1.2, size, size, m.rock, { round: 0.8 }),
    );
  });
}

function buildFrostHit(model, share) {
  const rest = 1 - share;
  const grown = Math.min(share * 3.2 + 0.35, 1);
  addWave(model, 12 + (AREA - 12) * ease(share), 2.6 * rest, frostSpark);
  spread(10, 0.15, (angle, index) => {
    const length = (index % 2 ? 40 : 29) * grown;
    const width = (index % 2 ? 6.4 : 8) * (1 - share * 0.55);
    const [x, y] = polar(angle, 9);
    model.at({ x, y, rz: (angle * 180) / Math.PI - 90 }, () =>
      model.cone(0, 0, 0, width, 0, length, m.ice, { sides: 5, round: 0.3 }),
    );
  });
  model.ball(0, 0, 4, 14 * (1 - share * 0.5), m.snow, { rough: 3, roughSize: 5 });
  spread(9, 0.5, (angle) => {
    const [x, y] = polar(angle, 16 + 34 * ease(share));
    addStar(model, x, y, 24, 5.4 * rest, frostSpark);
  });
}

/** A wall of shields rises around the hero. The middle stays free, so the hero can be seen. */
function buildShieldWall(model, share) {
  const grown = Math.min(share * 3 + 0.3, 1);
  addWave(model, AREA, 1.6, goldSpark);
  spread(8, FULL_TURN / 16, (angle, index) => {
    const [x, y] = polar(angle, AREA - 9);
    model.at({ x, y, z: 6 - y * 0.2, s: grown * 0.95 }, () => {
      // The turned squares make the point at the bottom.
      model.melt(0, () => {
        model.box(0, 3, 0, 17, 13, 3.4, m.gold, { round: 1.4 });
        model.at({ y: -3, rz: 45 }, () => model.box(0, 0, 0, 12, 12, 3.4, m.gold, { round: 1.4 }));
      });
      model.melt(0, () => {
        model.box(0, 3, 3, 12.6, 9, 3, m.blue, { round: 1 });
        model.at({ y: -2, z: 3, rz: 45 }, () =>
          model.box(0, 0, 0, 8.9, 8.9, 3, m.blue, { round: 1 }),
        );
      });
      model.box(0, 1, 9, 2.4, 11, 2, m.gold, { round: 0.6 });
      model.box(0, 3, 9, 8.4, 2.4, 2, m.gold, { round: 0.6 });
    });
    const shine = Math.sin(Math.min(Math.max(share * 1.6 - index * 0.06, 0), 1) * Math.PI);
    addStar(model, x + 5, y + 7, 28, 6 * shine, goldSpark);
  });
}

/** Rising chevrons: towers around the hero attack faster. */
function buildRally(model, share) {
  const rest = 1 - share;
  const reach = ease(share);
  addWave(model, 10 + (AREA - 10) * reach, 2.4 * rest, goldSpark);
  spread(12, 0.13, (angle, index) => {
    const end = (index % 2 ? 50 : 38) * (0.3 + 0.7 * reach);
    model.rod(polar(angle, end * 0.6), polar(angle, end), 0.5, goldSpark, {
      end: 1.8 * rest + 0.2,
    });
  });
  spread(6, FULL_TURN / 12, (angle, index) => {
    const [x, y] = polar(angle, 33);
    const size = Math.sin(Math.min(share * 1.1 + 0.18, 1) * Math.PI) * (index % 2 ? 1 : 1.25);
    if (size < 0.15) return;
    model.at({ x, y: y - 9 + share * 18, z: 14, s: size }, () => {
      for (const low of [0, -7]) {
        for (const side of [-1, 1]) {
          model.rod([0, low + 6, 0], [side * 7, low, 0], 2.1, m.gold);
        }
      }
    });
  });
}

/** The ground breaks open and roots burst out. */
function buildRootSlam(model, share) {
  const reach = Math.min(ease(share) * 1.25 + 0.15, 1);
  const sunk = share < 0.45 ? 1 : 1 - (share - 0.45) * 1.1;
  spread(9, 0.25, (angle, index) => {
    // The cracks run in zigzags.
    const length = (index % 2 ? AREA - 2 : AREA - 13) * reach;
    const points = [4, 0.4 * length, 0.7 * length, length].map((distance, step) =>
      polar(angle + (step % 2 ? 0.12 : -0.08), distance, -6),
    );
    points.slice(1).forEach((point, step) => {
      model.rod(points[step], point, 2.6 - step * 0.6, crack, { end: 2 - step * 0.6 });
    });
  });
  spread(7, 0.6, (angle, index) => {
    const from = 13 + (index % 3) * 8;
    const height = (index % 2 ? 23 : 17) * reach * sunk;
    const lean = Math.cos(angle) * 9;
    const [x, y] = polar(angle, from * (0.5 + 0.5 * reach));
    const bend = [x + lean * 0.4, y + height * 0.65, 6];
    model.ball(x, y, 0, [6.6, 3.8, 4], earth, { rough: 2, roughSize: 4 });
    model.rod([x, y, 2], bend, 4, m.bark, { end: 2.8 });
    model.rod(bend, [x + lean, y + height, 9], 2.8, m.bark, { end: 0.7 });
  });
  spread(12, 0.1, (angle, index) => {
    const [x, y] = polar(angle, (index % 2 ? AREA - 5 : AREA - 18) * reach);
    const jump = Math.sin(share * Math.PI) * 9;
    const size = 4 + (index % 3) * 1.5;
    model.at({ x, y: y + jump, z: 8, rz: index * 35 + share * 120, rx: index * 25 }, () =>
      model.box(0, 0, 0, size * 1.3, size, size, index % 2 ? m.rock : earth, { round: 1 }),
    );
  });
}

/** Tongues of flame race outwards over the ground and end in smoke. */
function buildFireBreath(model, share) {
  const reach = Math.min(ease(share) * 1.3 + 0.12, 1);
  const rest = 1 - share;
  if (share > 0.2) {
    model.melt(3, () =>
      spread(9, 0.4, (angle, index) => {
        const [x, y] = polar(angle, (AREA - 15) * reach * (0.7 + (index % 3) * 0.12));
        const size = (8 + (index % 3) * 2) * (0.5 + rest * 0.5);
        model.ball(x, y + share * 9, -8, size, darkSmoke, { rough: 1.4, roughSize: 8 });
      }),
    );
  }
  spread(13, 0.15, (angle, index) => {
    const length = (index % 2 ? AREA - 3 : AREA - 15) * reach;
    const start = length * Math.min(share * 0.9, 0.7);
    const width = (index % 2 ? 8 : 6.4) * rest + 0.6;
    const bend = angle + (index % 2 ? 0.16 : -0.14);
    const middle = polar(bend, (start + length) / 2, 2);
    model.rod(polar(angle, start, 0), middle, width, m.fire, { end: width * 0.8, rough: 1.4 });
    model.rod(middle, polar(angle, length, 4), width * 0.8, ember, { end: 0.5 });
  });
  const core = 21 * rest ** 1.4;
  if (core > 2) model.ball(0, 0, 4, core, spark, { rough: 2, roughSize: 7 });
  spread(10, 0.5, (angle, index) => {
    const [x, y] = polar(angle, (AREA - 9) * reach * (0.55 + (index % 4) * 0.13));
    model.ball(x, y + Math.sin(share * Math.PI) * 11, 12, 2.2 * rest + 0.5, spark);
  });
}

/** Dust and splinters roll out from under a new tower. */
function buildDust(model, share) {
  const reach = ease(share);
  // Only in front and at the sides, because it is drawn over the tower.
  model.melt(3, () => {
    for (let puff = 0; puff < 11; puff++) {
      const angle = Math.PI * (0.95 + (puff / 10) * 1.1);
      const distance = 34 + 20 * reach + (puff % 3) * 3;
      const size = [11, 7, 9, 5.5][puff % 4] * (1 - share * 0.7);
      const [x, y] = polar(angle, distance);
      const rise = share * (puff % 3 ? 6 : 14);
      model.ball(x, y * 0.5 + rise, -y * 0.3, size, dust, { rough: 1.2, roughSize: 9 });
    }
  });
  spread(6, 0.5, (angle, index) => {
    const x = Math.cos(angle) * (22 + 32 * reach);
    const y = Math.sin(share * Math.PI) * 26 - 10 + index * 2;
    model.at({ x, y, z: 26, rz: index * 50 + share * 220 }, () =>
      model.box(0, 0, 0, 10 * (1 - share * 0.5), 3, 3, index % 2 ? m.wood : m.rock, { round: 0.7 }),
    );
  });
}

/** Light climbs up the tower. */
function buildUpgrade(model, share) {
  for (const delay of [0, 0.25]) {
    const own = Math.min(Math.max((share - delay) / (1 - delay), 0), 1);
    const thickness = 2.4 * Math.sin((0.12 + own * 0.88) * Math.PI);
    if (thickness < 0.4) continue;
    model.at({ y: -40 + own * 74, rx: 37 }, () =>
      model.ring(0, 0, 0, 42 - own * 10, thickness, goldSpark),
    );
  }
  const twinkle = Math.sin((0.2 + share * 0.8) * Math.PI);
  spread(11, 0.3, (angle, index) => {
    const x = Math.cos(angle) * (30 + (index % 3) * 8);
    const y = -38 + (index % 4) * 11 + share * 50;
    addStar(model, x, y, 30, (5 + (index % 3) * 1.6) * twinkle, goldSpark);
  });
}

const FLAT = { pitch: 0, hasShadow: false, isOpen: true, isDetailed: true };

const shot = (name, width, height, build) => ({
  ...FLAT,
  file: `projectiles/${name}.png`,
  width,
  height,
  ground: [width / 2, height / 2],
  build,
});

/** Frames match HIT_SHEET and EFFECT_SHEET in src/presentation/game/battleManifest.ts. */
const effect = (name, { size, pixels = size, frames = 8 }, build) => ({
  ...FLAT,
  file: `effects/${name}.webp`,
  width: size,
  height: size,
  pixelWidth: pixels,
  ground: [size / 2, size / 2],
  sheet: { columns: frames / 2, frames },
  build,
});

module.exports = [
  shot('magic-orb', 80, 48, buildMagicOrb),
  shot('cannonball', 64, 40, buildCannonball),
  shot('ice-shard', 80, 40, buildIceShard),
  effect('magic-hit', { size: 96, frames: 6 }, buildMagicHit),
  effect('explosion', { size: 128 }, buildExplosion),
  effect('frost-hit', { size: 128 }, buildFrostHit),
  effect('shield-wall', { size: 128, pixels: 160 }, buildShieldWall),
  effect('rally', { size: 128, pixels: 160 }, buildRally),
  effect('root-slam', { size: 128, pixels: 192 }, buildRootSlam),
  effect('fire-breath', { size: 128, pixels: 192 }, buildFireBreath),
  effect('build-dust', { size: 128 }, buildDust),
  effect('upgrade', { size: 128 }, buildUpgrade),
  {
    ...FLAT,
    file: 'projectiles/arrow.png',
    width: 96,
    height: 32,
    ground: [48, 16],
    build: buildArrow,
  },
  {
    ...FLAT,
    file: 'effects/arrow-hit.webp',
    width: 96,
    height: 96,
    ground: [48, 48],
    sheet: { columns: 3, frames: 6 },
    build: buildArrowHit,
  },
];
