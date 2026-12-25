const { INK } = require('./kit');

/** Towers stand on y = 236 of a 220 x 280 grid. Levels grow taller and gain gold trim. */
const GRID = { width: 220, height: 280 };
const GOLD = { colors: ['#F3D98B', '#B98527'], from: [0, 40], to: [0, 230] };
const STONE = { colors: ['#B9B4A6', '#8B8577'], from: [50, 0], to: [170, 0] };
const WOOD = { colors: ['#B07D49', '#7A4F2A'], from: [55, 0], to: [165, 0] };

function drawBase(pen, level) {
  pen.oval(110, 242, 86, 26, '#1B2A1C', { alpha: 0.35, blur: 5 });
  pen.shape('M 34 222 C 34 200 186 200 186 222 V 236 C 186 262 34 262 34 236 Z', STONE);
  pen.fill('M 34 222 C 34 200 186 200 186 222 C 186 244 34 244 34 222 Z', '#CFC9B8');
  pen.line('M 70 243 V 253 M 110 247 V 257 M 150 243 V 253', '#6F6A5E', 4);
  if (level === 3) pen.line('M 34 226 C 34 248 186 248 186 226', GOLD, 7);
}

function drawFlag(pen, x, y, color) {
  pen.line(`M ${x} ${y} V ${y - 34}`, INK, 6);
  pen.shape(`M ${x} ${y - 34} L ${x + 32} ${y - 26} L ${x} ${y - 16} Z`, color, 3);
}

function drawArcher(pen, level) {
  const top = 126 - level * 8;
  drawBase(pen, level);
  const body = `M 66 226 L 76 ${top + 40} H 144 L 154 226 C 140 236 80 236 66 226 Z`;
  pen.shape(body, WOOD);
  pen.inside(body, () => {
    pen.line('M 92 90 L 88 240 M 110 90 V 240 M 128 90 L 132 240', '#5F3B1D', 3);
    pen.line(`M 60 232 L 146 ${top + 44} M 160 232 L 74 ${top + 44}`, '#8E5E33', 9);
    if (level > 1) {
      pen.fill('M 50 188 H 170 V 250 H 50 Z', STONE);
      pen.line('M 50 188 H 170 M 50 208 H 170 M 84 188 V 208 M 120 188 V 208', '#6F6A5E', 4);
      pen.line('M 102 208 V 236 M 138 208 V 236', '#6F6A5E', 4);
    }
  });
  pen.shape(`M 56 ${top + 8} H 164 V ${top + 42} H 56 Z`, WOOD);
  for (const x of [74, 92, 128, 146]) {
    pen.line(`M ${x} ${top + 11} V ${top + 39}`, '#5F3B1D', 3);
  }
  pen.line(`M 70 ${top + 4} V ${top - 20} M 150 ${top + 4} V ${top - 20}`, INK, 13);
  pen.line(`M 70 ${top + 4} V ${top - 20} M 150 ${top + 4} V ${top - 20}`, '#9A693A', 6);
  // An archer looking out between the posts.
  pen.ball(108, top - 4, 12, '#E8B98A', 4);
  pen.shape(
    `M 93 ${top - 4} C 92 ${top - 26} 126 ${top - 26} 123 ${top - 4} L 108 ${top - 13} Z`,
    '#3C6B3B',
    3,
  );
  pen.line(`M 130 ${top - 16} C 146 ${top - 8} 146 ${top + 10} 130 ${top + 18}`, INK, 9);
  pen.line(`M 130 ${top - 16} C 146 ${top - 8} 146 ${top + 10} 130 ${top + 18}`, '#E6C778', 5);
  const roof = `M 42 ${top - 18} L 110 ${top - 72} L 178 ${top - 18} C 150 ${top - 8} 70 ${top - 8} 42 ${top - 18} Z`;
  pen.shape(roof, { colors: ['#6FA05A', '#3C6B3B'], from: [50, 0], to: [170, 0] });
  pen.inside(roof, () =>
    pen.line(`M 110 ${top - 74} L 84 ${top} M 110 ${top - 74} L 136 ${top}`, '#2F5731', 4),
  );
  if (level === 3) {
    pen.line(`M 46 ${top - 17} C 70 ${top - 8} 150 ${top - 8} 174 ${top - 17}`, GOLD, 7);
    pen.line(`M 58 ${top + 25} H 162`, GOLD, 6);
  }
  if (level > 1) {
    pen.at(110, top - 68, 0.8, () => drawFlag(pen, 0, 0, level === 3 ? '#C69A42' : '#873E39'));
  }
}

function drawMage(pen, level) {
  const top = 134 - level * 11;
  drawBase(pen, level);
  const body = `M 72 228 C 84 190 82 160 80 ${top + 26} H 140 C 138 160 136 190 148 228 C 132 238 88 238 72 228 Z`;
  pen.shape(body, { colors: ['#A9A2BE', '#6D6487'], from: [70, 0], to: [150, 0] });
  pen.inside(body, () => {
    pen.line('M 60 206 H 160 M 60 182 H 160 M 100 206 V 236 M 122 182 V 206', '#574E70', 3);
  });
  pen.shape('M 97 234 V 212 C 97 194 123 194 123 212 V 234 Z', '#33254A', 3);
  const lit = `M 98 ${top + 64} V ${top + 52} C 98 ${top + 36} 122 ${top + 36} 122 ${top + 52} V ${top + 64} Z`;
  pen.shape(lit, '#F0C8FF', 3);
  pen.shape(`M 66 ${top + 6} H 154 L 142 ${top + 28} H 78 Z`, '#8D84A8');
  const roof = `M 58 ${top + 8} C 90 ${top - 10} 102 ${top - 36} 110 ${top - 58} C 118 ${top - 36} 130 ${top - 10} 162 ${top + 8} C 140 ${top + 18} 80 ${top + 18} 58 ${top + 8} Z`;
  pen.shape(roof, { colors: ['#9B6BD0', '#553088'], from: [60, 0], to: [160, 0] });
  pen.inside(roof, () =>
    pen.line(`M 108 ${top - 52} C 102 ${top - 20} 92 ${top} 84 ${top + 14}`, '#C19BEB', 5),
  );
  if (level > 1) {
    pen.line(`M 62 ${top + 9} C 80 ${top + 18} 140 ${top + 18} 158 ${top + 9}`, GOLD, 7);
  }
  const orb = 9 + level * 2;
  const orbY = top - 64;
  pen.oval(110, orbY, orb * 2, orb * 2, '#D9A8FF', { alpha: 0.6, blur: 6 });
  pen.ball(
    110,
    orbY,
    orb,
    { colors: ['#FFFFFF', '#B56BFF'], center: [105, orbY - 5], radius: orb * 1.6 },
    4,
  );
  if (level === 3) {
    for (const x of [42, 178]) {
      const y = top + 14;
      pen.shape(
        `M ${x} ${y - 22} L ${x + 11} ${y} L ${x} ${y + 22} L ${x - 11} ${y} Z`,
        '#CF9BFF',
        4,
      );
    }
  }
}

function drawCannon(pen, level) {
  const top = 158 - level * 8;
  drawBase(pen, level);
  const body = `M 48 ${top} H 172 L 164 230 C 146 242 74 242 56 230 Z`;
  pen.shape(body, { colors: ['#9A958A', '#5F5B53'], from: [48, 0], to: [172, 0] });
  pen.inside(body, () => {
    pen.line('M 40 188 H 180 M 40 210 H 180 M 80 166 V 188 M 140 166 V 188', '#4A463F', 4);
    pen.line('M 110 188 V 210 M 74 210 V 236 M 146 210 V 236', '#4A463F', 4);
    if (level > 1) pen.line(`M 40 ${top + 36} H 180`, level === 3 ? GOLD : '#873E39', 11);
  });
  // The barrel leans up and to the right, over the wall.
  pen.at(
    100,
    top - 10,
    1.05 + level * 0.08,
    () => {
      const steel = { colors: ['#7D828C', '#2C2F35'], from: [0, -20], to: [0, 20] };
      pen.shape('M -34 -21 C -48 -12 -48 12 -34 21 L 52 16 V -16 Z', steel);
      pen.shape('M 48 -22 H 66 V 22 H 48 Z', '#555A63', 4);
      pen.oval(66, 0, 5, 16, '#15161A');
      pen.line('M -14 -18 V 18 M 18 -16 V 16', level === 3 ? '#E0B450' : '#A3A8B1', 6);
    },
    { angle: -40 },
  );
  for (const x of [42, 76, 120, 154]) {
    pen.shape(`M ${x} ${top - 16} h 24 v 28 h -24 Z`, STONE);
  }
  pen.shape(`M 40 ${top + 6} H 180 V ${top + 22} H 40 Z`, '#A8A294');
  if (level === 3) {
    drawFlag(pen, 54, top - 16, '#873E39');
    pen.ball(110, top + 36, 13, GOLD, 4);
  }
}

function drawCrystal(pen, x, base, height, width, lean = 0) {
  const tip = `${x + lean} ${base - height}`;
  const left = `${x - width} ${base - height * 0.55}`;
  const right = `${x + width + lean / 2} ${base - height * 0.6}`;
  const outline = `M ${tip} L ${right} L ${x + width * 0.7} ${base} H ${x - width * 0.7} L ${left} Z`;
  pen.shape(outline, { colors: ['#E4F7FF', '#66B2DE'], from: [0, base - height], to: [0, base] });
  pen.fill(`M ${tip} L ${right} L ${x + width * 0.7} ${base} H ${x + 2} Z`, '#3F86B5', {
    alpha: 0.5,
  });
  pen.line(`M ${tip} L ${x} ${base - 6}`, '#F2FCFF', 3);
}

function drawFrost(pen, level) {
  drawBase(pen, level);
  const height = 110 + level * 22;
  pen.oval(110, 150, 70, 78, '#BDE9FF', { alpha: 0.35, blur: 14 });
  if (level > 1) {
    drawCrystal(pen, 62, 222, 66 + level * 10, 15, -14);
    drawCrystal(pen, 160, 222, 74 + level * 10, 15, 14);
  }
  drawCrystal(pen, 110, 224, height, 30);
  drawCrystal(pen, 82, 232, 62, 15, -8);
  drawCrystal(pen, 140, 232, 54, 14, 8);
  const snow =
    'M 52 214 L 68 224 L 88 218 L 110 230 L 134 218 L 152 226 L 170 214 L 164 236 C 140 250 80 250 56 236 Z';
  pen.shape(snow, '#EAF8FF', 4);
  if (level === 3) {
    const y = 224 - height - 20;
    const flake = `M 110 ${y - 16} V ${y + 16} M 96 ${y - 8} L 124 ${y + 8} M 96 ${y + 8} L 124 ${y - 8}`;
    pen.line(flake, INK, 13);
    pen.line(flake, '#F3D98B', 6);
  }
}

const TOWERS = { archer: drawArcher, mage: drawMage, cannon: drawCannon, frost: drawFrost };

module.exports = function saveTowers({ save }) {
  for (const [id, draw] of Object.entries(TOWERS)) {
    for (const level of [1, 2, 3]) {
      save(`towers/${id}/level-${level}.png`, GRID, (pen) => draw(pen, level));
    }
  }
};
