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

function dirt(x, y) {
  const [dark, light] = ['#A97C4B', '#D9B47C'].map(parse);
  const large = tileNoise(x, y, 128, 64, 11) * 0.5 + tileNoise(x, y, 32, 32, 12) * 0.5;
  const grit = (px, py) => tileNoise(px, py, 8, 8, 13) * 0.6 + tileNoise(px, py, 4, 4, 14) * 0.4;
  const pebble = clamp((tileNoise(x, y, 16, 16, 15) - 0.8) * 9);
  const color = blend(blend(dark, light, large), parse('#C9BBA2'), pebble * 0.6);
  const shade = 0.98 + relief(grit, x, y) * 0.34;
  return color.map((value) => value * shade);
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
  savePixels('scenery/ground/dirt.jpg', SIZE, SIZE, dirt);
  savePixels('ui/panels/stone.jpg', SIZE, SIZE, slab);
  const button = { width: 120, height: 120, pixelWidth: 180 };
  save('ui/buttons/octagon.png', button, (pen) => drawOctagon(pen, false));
  save('ui/buttons/octagon-ready.png', button, (pen) => drawOctagon(pen, true));
};
