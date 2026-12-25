const { INK } = require('./kit');

/** The plain signs. Icons of real things are 3D models in models/icons.js. */
const GRID = { width: 96, height: 96 };
const GOLD = { colors: ['#FBE7A6', '#C08A2B'], from: [0, 8], to: [0, 88] };
const STEEL = { colors: ['#F2F5F8', '#8794A3'], from: [16, 8], to: [80, 88] };
const PARCHMENT = '#F6EBCF';
const STAR = 'M 48 8 L 60 35 L 89 38 L 67 58 L 74 87 L 48 72 L 22 87 L 29 58 L 7 38 L 36 35 Z';

/** A thick symbol with a dark edge, used for plain controls. */
function drawGlyph(pen, svg, width = 11, color = PARCHMENT) {
  pen.line(svg, INK, width + 9);
  pen.line(svg, color, width);
}

function drawSpeaker(pen) {
  pen.shape('M 10 36 H 28 L 50 16 V 80 L 28 60 H 10 Z', PARCHMENT);
}

const ICONS = {
  pause(pen) {
    drawGlyph(pen, 'M 32 22 V 74 M 64 22 V 74', 15);
  },
  play(pen) {
    pen.shape('M 28 16 L 78 48 L 28 80 Z', PARCHMENT, 6);
  },
  settings(pen) {
    const teeth = Array.from({ length: 8 }, (_, index) => {
      const angle = (index / 8) * Math.PI * 2;
      const [x, y] = [Math.cos(angle), Math.sin(angle)];
      return `M ${48 + x * 24} ${48 + y * 24} L ${48 + x * 35} ${48 + y * 35}`;
    }).join(' ');
    pen.line(teeth, INK, 24);
    pen.oval(48, 48, 31, 31, INK);
    pen.line(teeth, '#D8D2C0', 14);
    pen.oval(48, 48, 26, 26, '#D8D2C0');
    pen.oval(48, 48, 12, 12, INK);
  },
  'star-empty'(pen) {
    pen.line(STAR, INK, 12);
    pen.fill(STAR, '#3B3A33');
    pen.line(STAR, '#8D8674', 4);
  },
  upgrade(pen) {
    pen.shape(
      'M 48 8 L 86 48 H 64 V 86 H 32 V 48 H 10 Z',
      { colors: ['#A6D977', '#4B8A43'], from: [0, 8], to: [0, 86] },
      5,
    );
  },
  sell(pen) {
    pen.shape(
      'M 36 30 C 8 48 6 88 30 88 H 66 C 90 88 88 48 60 30 Z',
      { colors: ['#B98652', '#76492A'], from: [0, 30], to: [0, 88] },
      5,
    );
    pen.shape('M 34 10 L 46 18 L 60 10 L 62 28 H 34 Z', '#9A693A', 4);
    pen.line('M 34 31 H 62', '#E6C778', 7);
    pen.oval(48, 62, 13, 13, '#8A5B12');
    pen.oval(48, 62, 10, 10, '#EBC765');
  },
  back(pen) {
    drawGlyph(pen, 'M 80 48 H 20 M 44 22 L 18 48 L 44 74', 11);
  },
  close(pen) {
    drawGlyph(pen, 'M 24 24 L 72 72 M 72 24 L 24 72', 12);
  },
  target(pen) {
    pen.ball(48, 48, 36, PARCHMENT, 5);
    pen.oval(48, 48, 28, 28, '#B94B43');
    pen.oval(48, 48, 18, 18, PARCHMENT);
    pen.oval(48, 48, 8, 8, '#B94B43');
  },
  damage(pen) {
    pen.shape('M 34 58 L 72 14 L 84 12 L 82 24 L 38 62 Z', STEEL, 5);
    drawGlyph(pen, 'M 24 48 L 48 72', 8, '#D9A945');
    drawGlyph(pen, 'M 32 64 L 16 80', 8, '#8E5E33');
  },
  range(pen) {
    pen.line('M 14 74 C 14 6 82 6 82 74', INK, 17);
    pen.line('M 14 74 C 14 6 82 6 82 74', '#D9A945', 8);
    drawGlyph(pen, 'M 48 84 V 34 M 36 46 L 48 32 L 60 46', 7);
  },
  cooldown(pen) {
    pen.shape(
      'M 24 10 H 72 V 20 C 72 36 56 42 54 48 C 56 54 72 60 72 76 V 86 H 24 V 76 C 24 60 40 54 42 48 C 40 42 24 36 24 20 Z',
      '#CFE6EE',
      5,
    );
    pen.fill(
      'M 33 26 H 63 C 60 36 52 40 48 46 C 44 40 36 36 33 26 Z M 32 82 C 34 70 44 68 48 62 C 52 68 62 70 64 82 Z',
      '#D9A945',
    );
    drawGlyph(pen, 'M 20 11 H 76 M 20 85 H 76', 6, '#8E5E33');
  },
  restart(pen) {
    drawGlyph(pen, 'M 76 50 C 76 88 20 88 20 50 C 20 18 58 12 70 32', 10);
    pen.shape('M 82 12 V 42 H 52 Z', PARCHMENT, 4);
  },
  home(pen) {
    pen.shape('M 18 30 H 30 V 40 H 42 V 30 H 54 V 40 H 66 V 30 H 78 V 86 H 18 Z', PARCHMENT, 5);
    pen.fill('M 38 86 V 68 C 38 54 58 54 58 68 V 86 Z', INK);
  },
  music(pen) {
    drawGlyph(pen, 'M 36 72 V 22 L 76 14 V 62', 8);
    pen.ball(27, 74, 11, PARCHMENT, 5);
    pen.ball(67, 64, 11, PARCHMENT, 5);
  },
  sound(pen) {
    drawSpeaker(pen);
    drawGlyph(pen, 'M 62 36 C 70 42 70 54 62 60 M 74 24 C 90 38 90 58 74 72', 6);
  },
  vibration(pen) {
    pen.shape('M 32 14 H 64 V 82 H 32 Z', PARCHMENT, 6);
    pen.fill('M 38 24 H 58 V 66 H 38 Z', '#536C8C');
    drawGlyph(pen, 'M 18 34 L 12 44 L 18 54 L 12 64 M 78 34 L 84 44 L 78 54 L 84 64', 5);
  },
  effects(pen) {
    pen.shape('M 42 10 L 50 38 L 78 48 L 50 58 L 42 86 L 34 58 L 6 48 L 34 38 Z', GOLD, 5);
    pen.shape('M 76 10 L 80 20 L 90 24 L 80 28 L 76 38 L 72 28 L 62 24 L 72 20 Z', PARCHMENT, 3);
  },
  check(pen) {
    drawGlyph(pen, 'M 18 50 L 40 72 L 80 26', 13, '#A6D977');
  },
  warning(pen) {
    pen.shape(
      'M 48 10 L 90 84 H 6 Z',
      { colors: ['#FFCF6B', '#D98A2B'], from: [0, 10], to: [0, 84] },
      5,
    );
    pen.line('M 48 36 V 58', INK, 10);
    pen.oval(48, 72, 6, 6, INK);
  },
};

module.exports = function saveIcons({ save }) {
  for (const [id, draw] of Object.entries(ICONS)) save(`icons/${id}.png`, GRID, draw);
};
