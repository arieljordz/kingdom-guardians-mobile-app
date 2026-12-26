/** Surfaces that repeat without a seam, and the frames of the battle controls. */
const SIZE = 512;

function hash(x, y, seed) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2147483629);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Smooth random values that repeat after SIZE pixels. */
function tileNoise(x, y, cellX, cellY, seed) {
  const [columns, rows] = [SIZE / cellX, SIZE / cellY];
  const [left, top] = [Math.floor(x / cellX), Math.floor(y / cellY)];
  let [fx, fy] = [x / cellX - left, y / cellY - top];
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const at = (dx, dy) => hash((left + dx) % columns, (top + dy) % rows, seed);
  const above = at(0, 0) + (at(1, 0) - at(0, 0)) * fx;
  const below = at(0, 1) + (at(1, 1) - at(0, 1)) * fx;
  return above + (below - above) * fy;
}

const parse = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const blend = (a, b, share) => a.map((value, index) => value + (b[index] - value) * share);
const clamp = (value) => Math.min(Math.max(value, 0), 1);

/** Lights a height map from the upper left. */
const relief = (height, x, y) => height(x, y) - height((x + 2) % SIZE, (y + 2) % SIZE);

function grass(x, y) {
  const [dark, middle, light] = ['#4F7A2C', '#67953A', '#8AB04A'].map(parse);
  const large = tileNoise(x, y, 128, 64, 1) * 0.6 + tileNoise(x, y, 32, 32, 2) * 0.4;
  const blades = (px, py) => tileNoise(px, py, 4, 16, 3) * 0.6 + tileNoise(px, py, 4, 8, 4) * 0.4;
  const base = large < 0.5 ? blend(dark, middle, large * 2) : blend(middle, light, large * 2 - 1);
  const shade = 0.94 + relief(blades, x, y) * 0.42 + (blades(x, y) - 0.5) * 0.12;
  return base.map((value) => value * shade);
}

/** Trodden earth with grit and pebbles, in the colors of each world. */
const createEarth = (colors, pebbleColor) => (x, y) => {
  const [dark, light] = colors.map(parse);
  const large = tileNoise(x, y, 128, 64, 11) * 0.5 + tileNoise(x, y, 32, 32, 12) * 0.5;
  const grit = (px, py) => tileNoise(px, py, 8, 8, 13) * 0.6 + tileNoise(px, py, 4, 4, 14) * 0.4;
  const pebble = clamp((tileNoise(x, y, 16, 16, 15) - 0.8) * 9);
  const color = blend(blend(dark, light, large), parse(pebbleColor), pebble * 0.6);
  const shade = 0.98 + relief(grit, x, y) * 0.34;
  return color.map((value) => value * shade);
};

/** Sand blown into long, uneven ripples. */
function sand(x, y) {
  const [dark, light] = ['#D3A05C', '#EFC98A'].map(parse);
  const large = tileNoise(x, y, 128, 128, 31) * 0.6 + tileNoise(x, y, 64, 32, 32) * 0.4;
  const ripples = (px, py) => {
    const bend = tileNoise(px, py, 128, 64, 33) * 9 + tileNoise(px, py, 32, 32, 34) * 1.6;
    return Math.sin((py / SIZE) * Math.PI * 2 * 22 + bend) * 0.5 + 0.5;
  };
  const grain = tileNoise(x, y, 4, 4, 35) - 0.5;
  const shade = 0.98 + relief(ripples, x, y) * 0.11 + grain * 0.07;
  return blend(dark, light, large).map((value) => value * shade);
}

/** Soft drifts with a few sparkling crystals. */
function snow(x, y) {
  const [dark, light] = ['#BCD3E3', '#F2F8FC'].map(parse);
  const drifts = (px, py) =>
    tileNoise(px, py, 128, 64, 41) * 0.6 + tileNoise(px, py, 32, 32, 42) * 0.4;
  const grain = tileNoise(x, y, 4, 4, 43);
  const sparkle = grain > 0.94 ? 0.05 : 0;
  const shade = 0.98 + relief(drifts, x, y) * 0.5 + (grain - 0.5) * 0.03 + sparkle;
  return blend(dark, light, drifts(x, y)).map((value) => value * shade);
}

/** Black ground that is split by thin, glowing cracks. */
function ash(x, y) {
  const [dark, light] = ['#352D33', '#5A4E52'].map(parse);
  const large = tileNoise(x, y, 128, 64, 51) * 0.5 + tileNoise(x, y, 32, 32, 52) * 0.5;
  const grit = (px, py) => tileNoise(px, py, 16, 16, 53) * 0.6 + tileNoise(px, py, 4, 4, 54) * 0.4;
  const base = blend(dark, light, large).map((value) => value * (1 + relief(grit, x, y) * 0.42));
  // Cracks follow the line where smooth noise crosses its middle, but only in some places.
  const line = Math.abs(
    tileNoise(x, y, 64, 64, 55) * 0.75 + tileNoise(x, y, 16, 16, 56) * 0.25 - 0.5,
  );
  const place = clamp((tileNoise(x, y, 128, 128, 57) - 0.56) * 6);
  const heat = clamp(1 - line / 0.05) * place;
  const core = clamp(1 - line / 0.014) * place;
  return blend(blend(base, parse('#8E3418'), heat * 0.7), parse('#FF8A2E'), core * 0.85);
}

function slab(x, y) {
  const [dark, light] = ['#34363A', '#4A4C50'].map(parse);
  const large = tileNoise(x, y, 128, 128, 21) * 0.5 + tileNoise(x, y, 32, 32, 22) * 0.5;
  const grit = (px, py) => tileNoise(px, py, 16, 16, 23) * 0.6 + tileNoise(px, py, 4, 4, 24) * 0.4;
  return blend(dark, light, large).map((value) => value * (1 + relief(grit, x, y) * 0.4));
}

const OCTAGON = 'M 30 6 H 90 L 114 30 V 90 L 90 114 H 30 L 6 90 V 30 Z';

/** An eight-sided stone button. Its rim shines while the ability is ready. */
function drawOctagon(pen, isReady) {
  const rim = isReady
    ? { colors: ['#FFE39A', '#C98718', '#8A5A14'], from: [20, 0], to: [90, 120] }
    : { colors: ['#8C8A86', '#4B4A49', '#2C2B2B'], from: [20, 0], to: [90, 120] };
  pen.line(OCTAGON, '#0E0F11', 12);
  pen.fill(OCTAGON, rim);
  pen.at(60, 60, 0.87, () =>
    pen.at(-60, -60, 1, () => {
      pen.line(OCTAGON, '#141517', 5);
      pen.fill(OCTAGON, {
        colors: isReady ? ['#4A5C7C', '#1E2A41'] : ['#4B4D52', '#25272B'],
        from: [0, 6],
        to: [0, 114],
      });
      pen.fill('M 30 6 H 90 L 114 30 H 6 Z', '#FFFFFF', { alpha: 0.09 });
    }),
  );
}

module.exports = function saveTextures({ save, savePixels }) {
  savePixels('scenery/ground/grass.jpg', SIZE, SIZE, grass);
  savePixels('scenery/ground/dirt.jpg', SIZE, SIZE, createEarth(['#A97C4B', '#D9B47C'], '#C9BBA2'));
  savePixels('scenery/ground/sand.jpg', SIZE, SIZE, sand);
  savePixels('scenery/ground/clay.jpg', SIZE, SIZE, createEarth(['#8E5A34', '#B98150'], '#D2A678'));
  savePixels('scenery/ground/snow.jpg', SIZE, SIZE, snow);
  savePixels(
    'scenery/ground/frozen-earth.jpg',
    SIZE,
    SIZE,
    createEarth(['#77706C', '#A39B94'], '#D7DEE3'),
  );
  savePixels('scenery/ground/ash.jpg', SIZE, SIZE, ash);
  savePixels(
    'scenery/ground/cinder.jpg',
    SIZE,
    SIZE,
    createEarth(['#8A7468', '#B59C88'], '#6A5A54'),
  );
  savePixels('ui/panels/stone.jpg', SIZE, SIZE, slab);
  const button = { width: 120, height: 120, pixelWidth: 180 };
  save('ui/buttons/octagon.png', button, (pen) => drawOctagon(pen, false));
  save('ui/buttons/octagon-ready.png', button, (pen) => drawOctagon(pen, true));
};
