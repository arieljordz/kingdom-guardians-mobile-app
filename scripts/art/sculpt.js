/**
 * A small 3D renderer. Models are built from simple solids and rendered to pictures
 * with real light, shadow and depth, so the game itself only draws flat images.
 *
 * World units are pixels of the picture's grid. Y points up, Z towards the viewer.
 */
const LIGHT = normalize([-0.62, 0.95, 0.5]);
const RIM_LIGHT = normalize([0.75, 0.5, -0.45]);
const KEY = [1.75, 1.58, 1.3];
const SKY = [0.5, 0.6, 0.82];
const BOUNCE = [0.3, 0.27, 0.19];
/** Light that has passed through skin. */
const FLESH = [0.42, 0.13, 0.05];
const MAX_STEPS = 90;
const HIT_DISTANCE = 0.12;
const TILE = 16;

function normalize([x, y, z]) {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

/** Hex color to linear light. */
function rgb(hex) {
  return [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);
}

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
const mix = (a, b, share) => a + (b - a) * share;
const smooth = (low, high, value) => {
  const share = clamp((value - low) / (high - low), 0, 1);
  return share * share * (3 - 2 * share);
};

function hash(x, y, z = 0) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483629);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Smooth random values from 0 to 1. */
function noise(x, y, z) {
  const [ix, iy, iz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  let [fx, fy, fz] = [x - ix, y - iy, z - iz];
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  fz = fz * fz * (3 - 2 * fz);
  const row = (dy, dz) => mix(hash(ix, iy + dy, iz + dz), hash(ix + 1, iy + dy, iz + dz), fx);
  return mix(mix(row(0, 0), row(1, 0), fy), mix(row(0, 1), row(1, 1), fy), fz);
}

const cloudy = (x, y, z) => noise(x, y, z) * 0.65 + noise(x * 2.1, y * 2.1, z * 2.1) * 0.35;

// Surface patterns return [brightness, height, tint]. Height bends the light, as if it were
// carved. Tint is optional: -1 is colder and 1 warmer. Only detailed models use it.

/** One brick or plank wall on flat coordinates. */
function tiles(u, v, width, height, gap, seed) {
  const row = Math.floor(v / height);
  const shifted = u / width + (row % 2 ? 0.5 : 0) + hash(row, seed) * 0.2;
  const column = Math.floor(shifted);
  const edgeU = Math.min(shifted - column, 1 - shifted + column) * width;
  const edgeV = Math.min(v / height - row, 1 - v / height + row) * height;
  const body = smooth(0, gap, Math.min(edgeU, edgeV));
  const tint = hash(column, row, seed + 11) * 2 - 1;
  return [mix(0.42, 0.82 + hash(column, row, seed) * 0.36, body), body, tint];
}

const patterns = {
  /** Stone courses around a round tower. */
  roundBricks:
    (radius, width = 17, height = 12) =>
    (x, y, z, normal) => {
      const grit = noise(x * 0.35, y * 0.35, z * 0.35);
      // Tops of round steps get wedge-shaped stones.
      const angle = Math.atan2(x, z) * radius;
      const v = Math.abs(normal[1]) > 0.75 ? Math.hypot(x, z) + 300 : y + 300;
      const [shade, body] = tiles(angle, v, width, height, 2.4, 3);
      return [shade * (0.85 + grit * 0.3), body * 1.3 + grit * 0.6];
    },
  /** Stone courses on flat walls. */
  bricks:
    (width = 20, height = 13) =>
    (x, y, z, normal) => {
      const grit = noise(x * 0.35, y * 0.35, z * 0.35);
      const [u, v] =
        Math.abs(normal[1]) > 0.75 ? [x, z + 300] : [Math.abs(normal[0]) > 0.7 ? z : x, y + 300];
      const [shade, body] = tiles(u, v, width, height, 2.4, 5);
      return [shade * (0.85 + grit * 0.3), body * 1.3 + grit * 0.6];
    },
  /** Boards that run along one axis. */
  wood:
    (board = 11, axis = 'y') =>
    (x, y, z, normal) => {
      const along = axis === 'y' ? y : x;
      let across = axis === 'y' ? x + z * 0.6 : y;
      if (axis === 'x' && Math.abs(normal[1]) > 0.7) across = z;
      const plank = Math.floor(across / board + 100);
      const edge = Math.abs(across / board + 100 - plank - 0.5) * 2;
      const grain = noise(across * 0.9, along * 0.07, plank * 7);
      const body = 1 - smooth(0.78, 1, edge);
      return [
        mix(0.45, 0.72 + grain * 0.4 + hash(plank, 9) * 0.18, body),
        body * 1.2 + grain * 0.5,
      ];
    },
  shingles:
    (radius, width = 14, height = 11) =>
    (x, y, z) => {
      const row = Math.floor(y / height + 100);
      const angle = (Math.atan2(x, z) * radius) / width + (row % 2) * 0.5;
      const column = Math.floor(angle);
      const u = Math.abs(angle - column - 0.5) * 2;
      const drop = y / height + 100 - row;
      const body = 1 - smooth(0.72, 1, u);
      const shade = mix(0.55, 0.8 + hash(column, row) * 0.35, body) * mix(1.12, 0.62, drop ** 1.6);
      return [shade, body + (1 - drop) * 1.8];
    },
  /** Soft variation, for cloth, skin and earth. */
  mottled:
    (size = 14, amount = 0.3, depth = 0.4) =>
    (x, y, z) => {
      const value = cloudy(x / size, y / size, z / size);
      return [1 - amount / 2 + value * amount, value * depth];
    },
  /** Slow swirls of energy. */
  swirl:
    (size = 12) =>
    (x, y, z) => {
      const bend = cloudy(x / size, y / size, z / size) * 9;
      const wave = Math.sin(y / (size * 0.35) + x / size + bend);
      return [0.75 + wave * 0.5, 0];
    },
  leaves:
    (size = 5) =>
    (x, y, z) => {
      const large = noise(x / (size * 3), y / (size * 3), z / (size * 3));
      const small = noise(x / size, y / size, z / size);
      return [0.5 + small * 0.65 + large * 0.35, small * size * 0.75];
    },
  bark:
    (size = 5) =>
    (x, y, z) => {
      const groove = noise(x / size, y / (size * 7), z / size);
      return [0.55 + groove * 0.75, groove * size * 0.7];
    },
};

/**
 * `shine` is the strength of highlights, `gloss` their sharpness, `glow` light of its own.
 * `soft` lets warm light through where it is dark, like skin.
 */
function material(
  color,
  {
    pattern = null,
    shine = 0.12,
    gloss = 18,
    metal = 0,
    glow = 0,
    soft = 0,
    tip = null,
    tipAt = [0, 1],
  } = {},
) {
  return {
    color: rgb(color),
    pattern,
    shine,
    gloss,
    metal,
    glow,
    soft,
    tip: tip && rgb(tip),
    tipAt,
  };
}

const IDENTITY = { r: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0], s: 1 };

function multiply(a, b) {
  const result = [];
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 3; column++) {
      result.push(
        a[row * 3] * b[column] + a[row * 3 + 1] * b[column + 3] + a[row * 3 + 2] * b[column + 6],
      );
    }
  }
  return result;
}

function rotation(rx, ry, rz) {
  const [a, b, c] = [rx, ry, rz].map((degrees) => (degrees * Math.PI) / 180);
  const [ca, sa, cb, sb, cc, sc] = [a, b, c].flatMap((v) => [Math.cos(v), Math.sin(v)]);
  const x = [1, 0, 0, 0, ca, -sa, 0, sa, ca];
  const y = [cb, 0, sb, 0, 1, 0, -sb, 0, cb];
  const z = [cc, -sc, 0, sc, cc, 0, 0, 0, 1];
  return multiply(y, multiply(x, z));
}

const BALL = 0;
const BOX = 1;
const CONE = 2;
const ROD = 3;
const RING = 4;

/** Collects the solids of a model. */
class Model {
  constructor() {
    this.solids = [];
    this.space = IDENTITY;
    this.group = { id: 0, blend: 0 };
    this.groupCount = 0;
  }

  /** Draws in a moved, turned (in degrees) or scaled space. */
  at({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 }, draw) {
    const outer = this.space;
    const r = outer.r;
    const [px, py, pz] = [x * outer.s, y * outer.s, z * outer.s];
    this.space = {
      r: multiply(r, rotation(rx, ry, rz)),
      t: [
        outer.t[0] + r[0] * px + r[1] * py + r[2] * pz,
        outer.t[1] + r[3] * px + r[4] * py + r[5] * pz,
        outer.t[2] + r[6] * px + r[7] * py + r[8] * pz,
      ],
      s: outer.s * s,
    };
    draw();
    this.space = outer;
  }

  // `warp` bends a solid. `stretch` is the most it lengthens distances, so rays do not overshoot.

  /** Solids inside melt into each other over `blend` units. */
  melt(blend, draw) {
    const outer = this.group;
    this.group = { id: ++this.groupCount, blend: blend * this.space.s };
    draw();
    this.group = outer;
  }

  add(kind, size, center, bound, surface, options = {}) {
    const { r, t, s } = this.space;
    const { rough = 0, roughSize = 10, isCut = false, warp = null, stretch = 1 } = options;
    const [cx, cy, cz] = center;
    this.solids.push({
      kind,
      size,
      surface,
      rough,
      roughSize,
      isCut,
      warp,
      stretch,
      r,
      t,
      s,
      group: this.group.id === 0 ? ++this.groupCount : this.group.id,
      blend: this.group.blend,
      x: t[0] + (r[0] * cx + r[1] * cy + r[2] * cz) * s,
      y: t[1] + (r[3] * cx + r[4] * cy + r[5] * cz) * s,
      z: t[2] + (r[6] * cx + r[7] * cy + r[8] * cz) * s,
      bound: (bound + rough + (options.warpReach ?? 0)) * s,
    });
  }

  ball(x, y, z, radius, surface, options) {
    const radii = Array.isArray(radius) ? radius : [radius, radius, radius];
    this.at({ x, y, z }, () =>
      this.add(BALL, radii, [0, 0, 0], Math.max(...radii), surface, options),
    );
  }

  /** Centered on x, y, z. Sizes are full width, height and depth. */
  box(x, y, z, width, height, depth, surface, { round = 2, ...options } = {}) {
    const half = [width / 2, height / 2, depth / 2];
    this.at({ x, y, z }, () =>
      this.add(BOX, [...half, round], [0, 0, 0], Math.hypot(...half), surface, options),
    );
  }

  /** Stands on x, y, z. `sides` makes it angular, such as a crystal. */
  cone(x, y, z, bottom, top, height, surface, { round = 1.5, sides = 0, ...options } = {}) {
    const widest = Math.max(bottom, top) / (sides ? Math.cos(Math.PI / sides) : 1);
    this.at({ x, y, z }, () =>
      this.add(
        CONE,
        [
          Math.max(bottom - round, 0),
          Math.max(top - round, 0),
          height / 2 - round,
          round,
          sides,
          height / 2,
        ],
        [0, height / 2, 0],
        Math.hypot(widest, height / 2),
        surface,
        options,
      ),
    );
  }

  /** A round bar between two points. */
  rod(from, to, startRadius, surface, { end = startRadius, ...options } = {}) {
    const line = to.map((value, axis) => value - from[axis]);
    const length = Math.hypot(...line);
    this.at({ x: from[0], y: from[1], z: from[2] }, () =>
      this.add(
        ROD,
        [...line, startRadius, end, length * length || 1],
        line.map((value) => value / 2),
        length / 2 + Math.max(startRadius, end),
        surface,
        options,
      ),
    );
  }

  /** Lies flat unless it is turned. */
  ring(x, y, z, radius, thickness, surface, options) {
    this.at({ x, y, z }, () =>
      this.add(RING, [radius, thickness], [0, 0, 0], radius + thickness, surface, options),
    );
  }
}

/** Distance from a point in world space to one solid. */
function measure(solid, x, y, z) {
  const { r, t, s, size, kind } = solid;
  const [dx, dy, dz] = [x - t[0], y - t[1], z - t[2]];
  let px = (r[0] * dx + r[3] * dy + r[6] * dz) / s;
  let py = (r[1] * dx + r[4] * dy + r[7] * dz) / s;
  let pz = (r[2] * dx + r[5] * dy + r[8] * dz) / s;
  if (solid.warp) [px, py, pz] = solid.warp(px, py, pz);
  let distance;
  if (kind === BALL) {
    const [a, b, c] = size;
    if (a === b && b === c) {
      distance = Math.sqrt(px * px + py * py + pz * pz) - a;
    } else {
      const k = Math.sqrt((px / a) ** 2 + (py / b) ** 2 + (pz / c) ** 2);
      const slope = Math.sqrt((px / (a * a)) ** 2 + (py / (b * b)) ** 2 + (pz / (c * c)) ** 2);
      distance = slope === 0 ? -Math.min(a, b, c) : (k * (k - 1)) / slope;
    }
  } else if (kind === BOX) {
    const round = size[3];
    const qx = Math.abs(px) - size[0] + round;
    const qy = Math.abs(py) - size[1] + round;
    const qz = Math.abs(pz) - size[2] + round;
    const outside = Math.sqrt(Math.max(qx, 0) ** 2 + Math.max(qy, 0) ** 2 + Math.max(qz, 0) ** 2);
    distance = outside + Math.min(Math.max(qx, qy, qz), 0) - round;
  } else if (kind === CONE) {
    const [bottom, top, half, round, sides, middle] = size;
    let radius = Math.sqrt(px * px + pz * pz);
    if (sides) {
      const sector = (Math.PI * 2) / sides;
      const angle = Math.atan2(px, pz);
      radius *= Math.cos(angle - Math.round(angle / sector) * sector);
    }
    const height = py - middle;
    const capX = radius - Math.min(radius, height < 0 ? bottom : top);
    const capY = Math.abs(height) - half;
    const [lineX, lineY] = [top - bottom, 2 * half];
    const share = clamp(
      ((top - radius) * lineX + (half - height) * lineY) / (lineX * lineX + lineY * lineY),
      0,
      1,
    );
    const sideX = radius - top + lineX * share;
    const sideY = height - half + lineY * share;
    const sign = sideX < 0 && capY < 0 ? -1 : 1;
    distance = sign * Math.sqrt(Math.min(capX ** 2 + capY ** 2, sideX ** 2 + sideY ** 2)) - round;
  } else if (kind === ROD) {
    const share = clamp((px * size[0] + py * size[1] + pz * size[2]) / size[5], 0, 1);
    distance =
      Math.sqrt(
        (px - size[0] * share) ** 2 + (py - size[1] * share) ** 2 + (pz - size[2] * share) ** 2,
      ) - mix(size[3], size[4], share);
  } else {
    distance = Math.sqrt((Math.sqrt(px * px + pz * pz) - size[0]) ** 2 + py * py) - size[1];
  }
  if (solid.rough && distance < solid.rough * 3) {
    const { roughSize } = solid;
    distance -=
      (cloudy(px / roughSize + 50, py / roughSize + 50, pz / roughSize + 50) - 0.4) * solid.rough;
  }
  return (distance * s) / solid.stretch;
}

let nearest = null;

/** Distance to the model. Leaves the closest solid in `nearest`. */
function measureAll(solids, x, y, z) {
  let best = Infinity;
  let bestSolid = null;
  let index = 0;
  while (index < solids.length) {
    const { group, blend } = solids[index];
    let distance = Infinity;
    let closest = Infinity;
    let owner = null;
    for (; index < solids.length && solids[index].group === group; index++) {
      const solid = solids[index];
      const gap =
        Math.sqrt((x - solid.x) ** 2 + (y - solid.y) ** 2 + (z - solid.z) ** 2) - solid.bound;
      if (solid.isCut) {
        if (gap < -distance || gap < 2) {
          const cut = -measure(solid, x, y, z);
          if (cut > distance) {
            distance = cut;
            owner = solid;
          }
        }
        continue;
      }
      if (gap > best + blend && gap > distance + blend) continue;
      const own = measure(solid, x, y, z);
      if (own < closest) {
        closest = own;
        owner = solid;
      }
      if (blend && distance !== Infinity) {
        const share = Math.max(blend - Math.abs(distance - own), 0) / blend;
        distance = Math.min(distance, own) - share * share * blend * 0.25;
      } else {
        distance = Math.min(distance, own);
      }
    }
    if (distance < best) {
      best = distance;
      bestSolid = owner;
    }
  }
  nearest = bestSolid;
  return best;
}

/** Keeps the solids that pass a test. A cut without the solid it shapes does nothing, so it goes. */
function select(solids, isKept) {
  const kept = solids.filter(isKept);
  const shaped = new Set(kept.filter(({ isCut }) => !isCut).map(({ group }) => group));
  return kept.filter(({ isCut, group }) => !isCut || shaped.has(group));
}

/** The solids close enough to the light ray from a point to shade it. */
function findShaders(solids, x, y, z, softness) {
  return select(solids, (solid) => {
    const [dx, dy, dz] = [solid.x - x, solid.y - y, solid.z - z];
    const along = dx * LIGHT[0] + dy * LIGHT[1] + dz * LIGHT[2];
    if (along < -solid.bound) return false;
    const aside = dx * dx + dy * dy + dz * dz - along * along;
    return aside < (solid.bound + solid.blend + Math.max(along, 0) / softness + 4) ** 2;
  });
}

/** How much of the light reaches a point, from 0 to 1. */
function traceShadow(all, x, y, z, softness) {
  const solids = findShaders(all, x, y, z, softness);
  if (!solids.length) return 1;
  let light = 1;
  let travelled = 3;
  for (let step = 0; step < 36 && travelled < 320; step++) {
    const distance = measureAll(
      solids,
      x + LIGHT[0] * travelled,
      y + LIGHT[1] * travelled,
      z + LIGHT[2] * travelled,
    );
    if (distance < 0.05) return 0;
    light = Math.min(light, (softness * distance) / travelled);
    travelled += clamp(distance, 2, 24);
  }
  return light;
}

/** Darkens creases, where little of the sky is visible. */
function traceOpenness(all, x, y, z, normal, reach) {
  const solids = select(
    all,
    (solid) =>
      (solid.x - x) ** 2 + (solid.y - y) ** 2 + (solid.z - z) ** 2 <
      (solid.bound + solid.blend + reach * 2) ** 2,
  );
  let blocked = 0;
  let weight = 1;
  for (let step = 1; step <= 4; step++) {
    const distance = (reach * step) / 4;
    const free = measureAll(
      solids,
      x + normal[0] * distance,
      y + normal[1] * distance,
      z + normal[2] * distance,
    );
    blocked += Math.max(distance - free, 0) * weight;
    weight *= 0.7;
  }
  return clamp(1 - (blocked / reach) * 0.85, 0, 1);
}

/** How far inside and outside a detailed model looks for worn edges and dirty creases. */
const WEAR_REACH = 2.2;

/** Brightens sharp edges, where paint and stone wear off, and darkens creases. */
function measureWear(near, x, y, z, normal) {
  const at = (distance) =>
    measureAll(near, x + normal[0] * distance, y + normal[1] * distance, z + normal[2] * distance);
  const edge = clamp(at(-WEAR_REACH) / WEAR_REACH + 1, 0, 1);
  const crease = clamp(1 - at(WEAR_REACH) / WEAR_REACH, 0, 1);
  return 1 + edge * 0.5 - crease * 0.4;
}

function shadeSurface(solids, near, solid, x, y, z, view, isDetailed) {
  const e = 0.35;
  const normal = normalize([
    measureAll(near, x + e, y, z) - measureAll(near, x - e, y, z),
    measureAll(near, x, y + e, z) - measureAll(near, x, y - e, z),
    measureAll(near, x, y, z + e) - measureAll(near, x, y, z - e),
  ]);
  const { surface, r, t, s } = solid;
  const toLocal = (vx, vy, vz) => [
    r[0] * vx + r[3] * vy + r[6] * vz,
    r[1] * vx + r[4] * vy + r[7] * vz,
    r[2] * vx + r[5] * vy + r[8] * vz,
  ];
  const local = toLocal((x - t[0]) / s, (y - t[1]) / s, (z - t[2]) / s);
  let brightness = 1;
  let tint = 0;
  let lit = normal;
  if (surface.pattern) {
    const facing = toLocal(...normal);
    const sample = (dx, dy, dz) =>
      surface.pattern(local[0] + dx, local[1] + dy, local[2] + dz, facing);
    const [shade, height, warmth = 0] = sample(0, 0, 0);
    brightness = shade;
    if (isDetailed) tint = warmth;
    const step = 0.6;
    const slope = [
      (sample(step, 0, 0)[1] - height) / step,
      (sample(0, step, 0)[1] - height) / step,
      (sample(0, 0, step)[1] - height) / step,
    ];
    const along = slope[0] * facing[0] + slope[1] * facing[1] + slope[2] * facing[2];
    const bent = slope.map((value, axis) => facing[axis] - (value - facing[axis] * along) * 0.75);
    lit = normalize([
      r[0] * bent[0] + r[1] * bent[1] + r[2] * bent[2],
      r[3] * bent[0] + r[4] * bent[1] + r[5] * bent[2],
      r[6] * bent[0] + r[7] * bent[1] + r[8] * bent[2],
    ]);
  }
  if (isDetailed && !surface.glow) brightness *= measureWear(near, x, y, z, normal);
  const tints = [1 + tint * 0.1, 1, 1 - tint * 0.13];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const facingLight = Math.max(dot(lit, LIGHT), 0);
  const start = [x + normal[0] * 0.8, y + normal[1] * 0.8, z + normal[2] * 0.8];
  const shadow = dot(normal, LIGHT) > 0 ? traceShadow(solids, ...start, 9) : 0;
  const openness = traceOpenness(solids, x, y, z, normal, 16);
  const half = normalize([LIGHT[0] - view[0], LIGHT[1] - view[1], LIGHT[2] - view[2]]);
  const highlight = Math.max(dot(lit, half), 0) ** surface.gloss * surface.shine * shadow;
  const edge = (1 - Math.max(-dot(lit, view), 0)) ** 3;
  const rim = edge * Math.max(dot(lit, RIM_LIGHT), 0) * 0.9 * openness;
  const sky = (0.5 + 0.5 * lit[1]) * openness;
  const bounce = (0.5 - 0.5 * lit[1]) * openness;
  // Metal mirrors a bright sky and a dark ground.
  const mirror = surface.metal * smooth(-0.15, 0.75, lit[1] * 0.7 + lit[2] * 0.5) * openness;
  const tipShare = surface.tip ? smooth(surface.tipAt[0], surface.tipAt[1], local[1]) : 0;
  return [0, 1, 2].map((channel) => {
    const base =
      (surface.tip
        ? mix(surface.color[channel], surface.tip[channel], tipShare)
        : surface.color[channel]) *
      brightness *
      tints[channel];
    const light =
      KEY[channel] * facingLight * shadow +
      SKY[channel] * sky +
      BOUNCE[channel] * bounce +
      FLESH[channel] * surface.soft * (1 - facingLight * shadow) * openness;
    return (
      base * (light * (1 - Math.min(surface.glow, 1) * 0.6) + mirror * 1.1 + surface.glow) +
      (surface.metal ? mix(0.5, base * 2.4, surface.metal) : 1) * highlight * 2.2 +
      SKY[channel] * rim
    );
  });
}

function toByte(value) {
  // Rolls off bright areas instead of clipping them.
  const toned = (value * (1 + value * 0.12)) / (1 + value * 0.42);
  return Math.round(clamp(toned, 0, 1) ** (1 / 2.2) * 255);
}

const FAR = 1e6;
/** A part this much nearer than its neighbor, in units, gets a contour around it. */
const CONTOUR_STEP = 5;

/** Darkens pixels right behind a nearer part, so overlapping shapes stay readable when small. */
function drawContours(pixels, depths, width, height, scale) {
  const reach = Math.max(Math.round(scale * 0.6), 1);
  for (let y = reach; y < height - reach; y++) {
    for (let x = reach; x < width - reach; x++) {
      const index = y * width + x;
      const depth = depths[index];
      if (depth === FAR) continue;
      const nearest = Math.min(
        depths[index - reach],
        depths[index + reach],
        depths[index - reach * width],
        depths[index + reach * width],
      );
      const isEdge = [
        index - reach,
        index + reach,
        index - reach * width,
        index + reach * width,
      ].some((neighbor) => depths[neighbor] === FAR);
      const share = Math.max(
        smooth(CONTOUR_STEP, CONTOUR_STEP * 3, depth - nearest),
        isEdge ? 0.7 : 0,
      );
      for (let channel = 0; channel < 3; channel++) pixels[index * 4 + channel] *= 1 - share * 0.55;
    }
  }
}

/**
 * Renders a model. `ground` is where 0,0,0 lands on the grid and `pitch` how far
 * the camera looks down, in degrees. `isDetailed` adds wear, tints and contours. Returns unpremultiplied RGBA pixels.
 */
function render(
  build,
  { width, height, scale, ground, pitch, hasShadow = true, isOpen = false, isDetailed = false },
) {
  const model = new Model();
  build(model);
  const { solids } = model;
  const angle = (pitch * Math.PI) / 180;
  const view = [0, -Math.sin(angle), -Math.cos(angle)];
  const up = [0, Math.cos(angle), -Math.sin(angle)];
  const pixelWidth = Math.round(width * scale);
  const pixelHeight = Math.round(height * scale);
  const pixels = new Uint8Array(pixelWidth * pixelHeight * 4);
  const glow = new Uint8Array(pixelWidth * pixelHeight * 4);
  const depths = new Float32Array(pixelWidth * pixelHeight).fill(FAR);
  let hasGlow = false;
  const start = 420;
  // Shadows on the ground are soft, so a coarse grid of them is enough.
  const cell = 6;
  const columns = Math.ceil(pixelWidth / cell) + 2;
  const shades = new Map();
  const shadeAt = (column, row) => {
    const key = row * columns + column;
    let alpha = shades.get(key);
    if (alpha === undefined) {
      const sx = (column * cell) / scale - ground[0];
      const depth = ((row * cell) / scale - ground[1]) / Math.sin(angle);
      const shade = 1 - traceShadow(solids, sx, 0.2, depth, 5);
      const contact = 1 - traceOpenness(solids, sx, 0.2, depth, [0, 1, 0], 26);
      alpha = Math.max(shade * 0.5, contact * 0.65);
      shades.set(key, alpha);
    }
    return alpha;
  };

  for (let tileY = 0; tileY < pixelHeight; tileY += TILE) {
    for (let tileX = 0; tileX < pixelWidth; tileX += TILE) {
      const reach = (TILE / scale) * 0.75;
      const middleX = (tileX + TILE / 2) / scale - ground[0];
      const middleY = ground[1] - (tileY + TILE / 2) / scale;
      const isNear = (solid) =>
        Math.hypot(solid.x - middleX, solid.y * up[1] + solid.z * up[2] - middleY) <
        solid.bound + solid.blend + reach;
      const near = select(solids, isNear);
      for (let py = tileY; py < Math.min(tileY + TILE, pixelHeight); py++) {
        for (let px = tileX; px < Math.min(tileX + TILE, pixelWidth); px++) {
          const at = (py * pixelWidth + px) * 4;
          const sx = (px + 0.5) / scale - ground[0];
          const sy = ground[1] - (py + 0.5) / scale;
          const origin = [
            sx - view[0] * start,
            up[1] * sy - view[1] * start,
            up[2] * sy - view[2] * start,
          ];
          let travelled = 0;
          let hit = null;
          if (near.length) {
            for (let step = 0; step < MAX_STEPS && travelled < start * 2; step++) {
              const distance = measureAll(
                near,
                origin[0] + view[0] * travelled,
                origin[1] + view[1] * travelled,
                origin[2] + view[2] * travelled,
              );
              if (distance < HIT_DISTANCE) {
                hit = nearest;
                break;
              }
              travelled += distance * 0.85;
            }
          }
          const [x, y, z] = origin.map((value, axis) => value + view[axis] * travelled);
          if (hit && (isOpen || y > -1)) {
            const color = shadeSurface(solids, near, hit, x, y, z, view, isDetailed);
            depths[at / 4] = travelled;
            for (let channel = 0; channel < 3; channel++)
              pixels[at + channel] = toByte(color[channel]);
            pixels[at + 3] = 255;
            if (hit.surface.glow > 0.8) {
              hasGlow = true;
              for (let channel = 0; channel < 3; channel++)
                glow[at + channel] = pixels[at + channel];
              glow[at + 3] = 255;
            }
          } else if (hasShadow) {
            const [column, row] = [Math.floor(px / cell), Math.floor(py / cell)];
            const [fx, fy] = [px / cell - column, py / cell - row];
            const above = mix(shadeAt(column, row), shadeAt(column + 1, row), fx);
            const below = mix(shadeAt(column, row + 1), shadeAt(column + 1, row + 1), fx);
            // Long shadows fade out before the picture ends.
            const border = Math.min(px, pixelWidth - px) / scale / (width * 0.2);
            const alpha =
              mix(above, below, fy) *
              smooth(0, 1, border) *
              smooth(0, 12, (pixelHeight - py) / scale);
            pixels[at] = 12;
            pixels[at + 1] = 18;
            pixels[at + 2] = 14;
            pixels[at + 3] = Math.round(alpha * 255);
          }
        }
      }
    }
  }
  if (isDetailed) drawContours(pixels, depths, pixelWidth, pixelHeight, scale);
  return { pixels, glow: hasGlow ? glow : null, width: pixelWidth, height: pixelHeight };
}

module.exports = { material, patterns, render, noise, cloudy };
