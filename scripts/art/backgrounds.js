const { CASTLE } = require('./models/scenery');
const { createRandom } = require('./random');

const WIDTH = 1600;
const HEIGHT = 900;
const FULL = `M 0 0 H ${WIDTH} V ${HEIGHT} H 0 Z`;

const sky = (...colors) => ({ colors, from: [0, 0], to: [0, HEIGHT * 0.75] });

/** A jagged or rolling horizon that reaches the bottom of the picture. */
function createRidge(random, baseY, height, step, isSmooth = false) {
  let ridge = `M -40 ${HEIGHT + 20} L -40 ${baseY}`;
  for (let x = -40; x < WIDTH + step; x += step) {
    const peak = baseY - height * (0.4 + random() * 0.6);
    const middle = x + step / 2;
    ridge += isSmooth
      ? ` Q ${middle} ${peak} ${x + step} ${baseY - height * 0.2 * random()}`
      : ` L ${middle} ${peak} L ${x + step} ${baseY - height * 0.25 * random()}`;
  }
  return `${ridge} L ${WIDTH + 60} ${HEIGHT + 20} Z`;
}

/** A band of flat pine silhouettes. */
function drawPineRow(pen, random, y, size, color) {
  for (let x = -20; x < WIDTH + 40; x += size * 0.42) {
    const height = size * (0.75 + random() * 0.5);
    const top = y - height;
    const half = size * 0.3;
    pen.fill(
      `M ${x} ${top} L ${x + half * 0.6} ${top + height * 0.4} H ${x + half * 0.35} L ${x + half} ${y} H ${x - half} ` +
        `L ${x - half * 0.35} ${top + height * 0.4} H ${x - half * 0.6} Z`,
      color,
    );
  }
  pen.fill(`M 0 ${y - 4} H ${WIDTH} V ${HEIGHT} H 0 Z`, color);
}

/** The castle stands on 0,0 and is about 520 wide. */
function drawCastle(pen, { wall, shade, roof, light }) {
  const drawTurret = (x, width, height) => {
    pen.fill(`M ${x} 0 V ${-height} H ${x + width} V 0 Z`, wall);
    pen.fill(`M ${x + width * 0.58} 0 V ${-height} H ${x + width} V 0 Z`, shade);
    pen.fill(
      `M ${x - 10} ${-height} H ${x + width + 10} L ${x + width / 2} ${-height - width * 1.35} Z`,
      roof,
    );
    pen.fill(`M ${x + width / 2 - 5} ${-height + 28} h 10 v 24 h -10 Z`, light);
    const tip = -height - width * 1.35;
    pen.line(`M ${x + width / 2} ${tip} v -34`, shade, 4);
    pen.fill(`M ${x + width / 2} ${tip - 34} l 34 9 l -34 10 Z`, '#A8443D');
  };
  drawTurret(-90, 70, 300);
  drawTurret(28, 60, 250);
  const keep =
    'M -120 0 V -190 h 24 v 20 h 24 v -20 h 24 v 20 h 24 v -20 h 24 v 20 h 24 v -20 h 24 v 20 h 24 v -20 h 24 v 20 h 24 v -20 h 24 V 0 Z';
  pen.fill(keep, wall);
  pen.fill('M 30 0 V -170 H 144 V 0 Z', shade, { alpha: 0.55 });
  drawTurret(-240, 64, 180);
  drawTurret(180, 64, 200);
  pen.fill('M -200 0 V -110 H 200 V 0 Z', wall);
  pen.fill('M 60 0 V -110 H 200 V 0 Z', shade, { alpha: 0.55 });
  for (let x = -200; x < 200; x += 40) pen.fill(`M ${x} -110 h 22 v -18 h -22 Z`, wall);
  pen.fill('M -34 0 V -48 C -34 -92 34 -92 34 -48 V 0 Z', '#2B1A10');
  for (const x of [-150, -90, 80, 130]) pen.fill(`M ${x} -78 h 12 v 24 h -12 Z`, light);
}

/** Stands a rendered model on x, y. `size` is its width. */
function place(pen, art, id, x, y, size, options) {
  pen.picture(art[id], x - size / 2, y - size * STANDING[id], size, options);
}

/** How far down each picture its model touches the ground, as a share of its width. */
const STANDING = {
  tree: 0.88,
  pine: 1.11,
  bush: 0.64,
  rock: 0.64,
  cliff: 0.64,
  flowers: 0.52,
  house: 0.77,
  banner: 1.08,
  fence: 0.4,
  mushrooms: 0.64,
  cactus: 0.97,
  palm: 0.93,
  sandstone: 0.64,
  'dry-bush': 0.64,
  bones: 0.42,
  tent: 0.61,
  'snow-pine': 1.11,
  'snow-rock': 0.64,
  'snow-cliff': 0.64,
  'ice-spikes': 0.72,
  'burnt-tree': 0.92,
  'lava-rock': 0.64,
  'lava-cliff': 0.64,
  'ember-vent': 0.4,
};

/** Plants in rows, the nearest last. */
function plant(pen, art, random, items) {
  for (const [id, x, y, size] of items.sort((a, b) => a[2] - b[2])) {
    place(pen, art, id, x, y, size, { flip: random() > 0.5 });
  }
}

function drawMainMenu(pen, art) {
  const random = createRandom(11);
  pen.fill(FULL, sky('#2F6FA8', '#6FA9CF', '#F2D9A8', '#F9E6BC'));
  pen.oval(1180, 430, 460, 400, '#FFE9B0', { alpha: 0.8, blur: 90 });
  for (const [x, y, size] of [
    [300, 150, 150],
    [700, 90, 110],
    [1420, 130, 140],
    [980, 210, 90],
  ]) {
    for (let puff = 0; puff < 7; puff++) {
      const [dx, dy] = [(random() - 0.5) * size * 2.2, (random() - 0.5) * size * 0.35];
      pen.oval(x + dx, y + dy, size * 0.5, size * 0.24, '#FFFFFF', { alpha: 0.5, blur: 14 });
    }
  }
  pen.fill(createRidge(random, 560, 260, 260), {
    colors: ['#8FB3C9', '#B9D0CF'],
    from: [0, 300],
    to: [0, 600],
  });
  pen.fill(createRidge(random, 610, 170, 200), {
    colors: ['#6C97A0', '#9DBFA8'],
    from: [0, 440],
    to: [0, 640],
  });
  drawPineRow(pen, random, 640, 90, '#5E8F78');
  pen.fill(createRidge(random, 650, 60, 320, true), '#6A9A4C');
  pen.picture(art.castle, 830, 150, 700);
  const meadow = { colors: ['#7FAE46', '#4C7A2C', '#2F5420'], from: [0, 620], to: [0, 900] };
  pen.fill(createRidge(random, 690, 40, 420, true), meadow);
  const road =
    'M 1160 640 C 1230 690 1010 700 1040 760 C 1070 820 860 840 790 930 H 1190 C 1190 860 1300 800 1230 740 C 1180 690 1270 680 1200 640 Z';
  pen.fill(road, '#5F4A2A', { alpha: 0.6, blur: 7 });
  pen.fill(road, { colors: ['#E3C28A', '#B0824F'], from: [0, 640], to: [0, 900] });
  const items = [
    ['pine', 40, 720, 210],
    ['pine', 210, 690, 170],
    ['tree', 330, 745, 220],
    ['pine', 480, 705, 150],
    ['tree', 640, 720, 170],
    ['pine', 760, 690, 130],
    ['house', 610, 800, 230],
    ['cliff', 120, 850, 330],
    ['pine', 1590, 700, 220],
    ['tree', 1500, 760, 240],
    ['cliff', 1430, 850, 260],
    ['pine', 1600, 850, 260],
    ['bush', 840, 800, 110],
    ['bush', 1330, 800, 120],
    ['banner', 990, 850, 120],
    ['banner', 1290, 860, 130],
    ['fence', 760, 860, 170],
    ['flowers', 1120, 900, 0],
    ['flowers', 480, 880, 130],
    ['flowers', 1240, 890, 120],
    ['rock', 700, 895, 90],
    ['tree', -10, 900, 260],
  ].filter(([, , , size]) => size > 0);
  plant(pen, art, random, items);
  pen.fill(FULL, { colors: ['#0C141400', '#0C1414A0'], from: [0, 600], to: [0, HEIGHT] });
  // Calm and dark behind the title and the buttons.
  pen.fill(FULL, { colors: ['#0C1420B8', '#0C142000'], from: [0, 0], to: [900, 0] });
}

function drawForest(pen, art) {
  const random = createRandom(21);
  pen.fill(FULL, sky('#4C93B8', '#A8CFA0', '#E9E6A8'));
  pen.oval(800, 420, 460, 340, '#FFF6C4', { alpha: 0.7, blur: 80 });
  drawPineRow(pen, random, 560, 330, '#8DB893');
  drawPineRow(pen, random, 640, 260, '#5F9468');
  pen.fill('M 0 640 C 400 580 1200 580 1600 640 V 920 H 0 Z', {
    colors: ['#86B34C', '#4C7A2C'],
    from: [0, 600],
    to: [0, 900],
  });
  const road = 'M 760 610 C 860 680 560 740 640 920 H 1080 C 900 780 1010 690 850 610 Z';
  pen.fill(road, '#5F4A2A', { alpha: 0.6, blur: 9 });
  pen.fill(road, { colors: ['#E6C78F', '#B48751'], from: [0, 610], to: [0, 900] });
  plant(pen, art, random, [
    ['pine', 260, 690, 380],
    ['pine', 560, 650, 240],
    ['tree', 90, 850, 560],
    ['pine', 1060, 650, 260],
    ['pine', 1330, 700, 380],
    ['tree', 1510, 870, 560],
    ['bush', 470, 800, 200],
    ['cliff', 1180, 850, 330],
    ['mushrooms', 420, 890, 150],
  ]);
}

function drawDesert(pen) {
  const random = createRandom(31);
  pen.fill(FULL, sky('#5C86A0', '#E9C38A', '#F7DFA8'));
  pen.oval(1180, 260, 90, 90, '#FFF6D0', { blur: 8 });
  pen.fill(createRidge(random, 560, 180, 380), '#C98F5E');
  for (const [x, size] of [
    [420, 300],
    [700, 210],
  ]) {
    pen.fill(`M ${x - size} 660 L ${x} ${660 - size * 1.1} L ${x + size} 660 Z`, '#DDA864');
    pen.fill(`M ${x} ${660 - size * 1.1} L ${x + size} 660 H ${x + size * 0.2} Z`, '#B57F45');
  }
  pen.fill(
    'M 1010 660 V 480 H 1050 V 430 C 1050 340 1200 340 1200 430 V 480 H 1240 V 660 Z',
    '#E8C48A',
  );
  pen.fill('M 1130 660 V 364 C 1180 366 1200 400 1200 430 V 480 H 1240 V 660 Z', '#C2935A');
  pen.fill('M 1095 660 V 570 C 1095 520 1155 520 1155 570 V 660 Z', '#6A4527');
  pen.fill(createRidge(random, 740, 110, 620, true), '#E0B36F');
  pen.fill(createRidge(random, 840, 90, 700, true), '#C99455');
  for (const [x, y, scale] of [
    [240, 800, 1],
    [1400, 830, 1.3],
  ]) {
    pen.line(
      `M ${x} ${y} v ${-190 * scale} M ${x} ${y - 70 * scale} h ${-54 * scale} v ${-60 * scale} M ${x} ${y - 95 * scale} h ${52 * scale} v ${-56 * scale}`,
      '#4F7A4B',
      34 * scale,
    );
  }
}

function drawMountains(pen) {
  const random = createRandom(41);
  pen.fill(FULL, sky('#34506E', '#87A9C4', '#DCEAF2'));
  for (const [x, height, half] of [
    [330, 520, 420],
    [1250, 560, 460],
    [800, 640, 430],
  ]) {
    const top = 760 - height;
    pen.fill(`M ${x - half} 760 L ${x} ${top} L ${x + half} 760 Z`, '#6E8CA8');
    pen.fill(`M ${x} ${top} L ${x + half} 760 H ${x + half * 0.15} Z`, '#4C6A87');
    const snow = height * 0.36;
    const edge = half * 0.36;
    pen.fill(
      `M ${x} ${top} L ${x + edge} ${top + snow} L ${x + edge * 0.45} ${top + snow * 0.8} L ${x} ${top + snow * 1.15} ` +
        `L ${x - edge * 0.5} ${top + snow * 0.8} L ${x - edge} ${top + snow} Z`,
      '#F4FAFD',
    );
  }
  drawPineRow(pen, random, 760, 150, '#3D6478');
  pen.fill(createRidge(random, 800, 80, 520, true), '#EAF4F9');
  pen.fill(createRidge(random, 870, 60, 600, true), '#C6DBE7');
  for (let flake = 0; flake < 90; flake++) {
    pen.oval(random() * WIDTH, random() * 760, 5, 5, '#FFFFFF', { alpha: 0.75 });
  }
}

function drawVolcano(pen) {
  const random = createRandom(51);
  pen.fill(FULL, sky('#2A1C26', '#6B2E2C', '#D9703A'));
  pen.oval(800, 220, 340, 220, '#FF9A3D', { alpha: 0.6, blur: 70 });
  pen.fill('M 180 780 L 640 270 L 700 300 L 800 276 L 900 302 L 960 270 L 1420 780 Z', '#3E2B33');
  pen.fill('M 820 780 L 800 276 L 900 302 L 960 270 L 1420 780 Z', '#2C1E26');
  pen.fill('M 640 270 L 700 300 L 800 276 L 900 302 L 960 270 L 900 250 H 700 Z', '#FFB04A');
  pen.line('M 730 290 C 700 400 780 460 730 560 C 700 640 760 700 720 790', '#FF7A2E', 26);
  pen.line('M 880 298 C 930 400 860 500 930 620 C 960 690 930 740 960 790', '#FF7A2E', 18);
  pen.fill(createRidge(random, 790, 150, 190), '#241920');
  pen.at(1240, 790, 0.72, () =>
    drawCastle(pen, { wall: '#4A3841', shade: '#2F232B', roof: '#7E2C28', light: '#FFB04A' }),
  );
  pen.fill(createRidge(random, 860, 60, 330), '#170F14');
  for (let ember = 0; ember < 60; ember++) {
    pen.oval(random() * WIDTH, 120 + random() * 640, 4, 4, '#FFC065', { alpha: 0.8 });
  }
}

/**
 * What each campaign map is made of. `border` lists what grows along the edges as
 * [chance up to, picture, width, extra width], and `middle` a few things beside the river.
 */
const MAPS = {
  forest: {
    ground: 'grass',
    patches: ['#A5C95A', '#2F5420'],
    river: {
      shadow: '#24401C',
      bank: '#A98B5C',
      deep: '#1F6E9E',
      water: '#3FA3CC',
      foam: '#BFEAF6',
    },
    border: [
      [0.55, 'pine', 130, 40],
      [0.86, 'tree', 160, 40],
      [1, 'cliff', 170, 0],
    ],
    middle: [
      ['cliff', 960, 250, 90],
      ['bush', 1130, 640, 90],
      ['flowers', 980, 700, 90],
    ],
  },
  desert: {
    ground: 'sand',
    patches: ['#FFE3A6', '#A8713A'],
    river: {
      shadow: '#8A5A2E',
      bank: '#7FA04A',
      deep: '#1C7F8E',
      water: '#3FB4B8',
      foam: '#D2F5EC',
    },
    border: [
      [0.36, 'palm', 160, 30],
      [0.6, 'cactus', 120, 30],
      [0.92, 'sandstone', 180, 20],
      [1, 'tent', 150, 0],
    ],
    middle: [
      ['palm', 950, 300, 130],
      ['bones', 1180, 670, 110],
      ['palm', 1150, 330, 110],
    ],
  },
  snow: {
    ground: 'snow',
    patches: ['#FFFFFF', '#7E9DB6'],
    river: {
      shadow: '#6E8DA6',
      bank: '#E8F3FA',
      deep: '#5FA6CE',
      water: '#A5D8EE',
      foam: '#FFFFFF',
    },
    border: [
      [0.66, 'snow-pine', 135, 40],
      [0.88, 'snow-cliff', 175, 0],
      [1, 'ice-spikes', 110, 20],
    ],
    middle: [
      ['ice-spikes', 960, 260, 90],
      ['snow-rock', 1150, 660, 90],
    ],
  },
  volcano: {
    ground: 'ash',
    patches: ['#8A5A48', '#1C151A'],
    river: {
      shadow: '#140D11',
      bank: '#2A2025',
      deep: '#B4320F',
      water: '#FF7A1E',
      foam: '#FFE08A',
    },
    border: [
      [0.42, 'burnt-tree', 150, 30],
      [0.88, 'lava-cliff', 175, 20],
      [1, 'ember-vent', 120, 0],
    ],
    middle: [
      ['ember-vent', 950, 270, 90],
      ['lava-rock', 1160, 660, 90],
    ],
  },
};

/** Seen from above, with a clear middle for the level markers. */
function drawCampaignMap(pen, art, { ground, patches, river: colors, border, middle }) {
  const random = createRandom(61);
  for (let y = 0; y < HEIGHT; y += 400) {
    for (let x = 0; x < WIDTH; x += 400) pen.picture(art[ground], x, y, 400.5);
  }
  for (let patch = 0; patch < 30; patch++) {
    const color = patches[random() > 0.5 ? 0 : 1];
    pen.oval(random() * WIDTH, random() * HEIGHT, 90 + random() * 110, 40 + random() * 40, color, {
      alpha: 0.22,
      blur: 26,
    });
  }
  const river = 'M 1010 -20 C 960 160 1120 260 1050 430 C 990 580 1130 700 1080 920';
  pen.line(river, colors.shadow, 96, { alpha: 0.5, blur: 9 });
  pen.line(river, colors.bank, 82);
  pen.line(river, colors.deep, 64);
  pen.line(river, colors.water, 44, { blur: 7 });
  pen.line(river, colors.foam, 6, { alpha: 0.55, blur: 2 });
  const items = [];
  for (let attempt = 0; attempt < 900; attempt++) {
    const x = random() * 1700 - 50;
    const y = random() * 1000 - 10;
    const isEdge = x < 90 || x > 1510 || y < 110 || y > 860;
    if (!isEdge || Math.abs(x - 1050) < 90) continue;
    if (!items.every((item) => Math.hypot(item[1] - x, item[2] - y) > 66)) continue;
    const roll = random();
    const [, id, width, extra] = border.find(([chance]) => roll < chance);
    items.push([id, x, y, extra > 0 ? width + random() * extra : width]);
  }
  items.push(...middle);
  plant(pen, art, random, items);
}

module.exports = function saveBackgrounds({ save, loadPicture, renderPicture }) {
  const art = Object.fromEntries(
    Object.keys(STANDING).map((id) => [id, loadPicture(`scenery/${id}.png`)]),
  );
  for (const { ground } of Object.values(MAPS)) {
    art[ground] = loadPicture(`scenery/ground/${ground}.jpg`);
  }
  const page = { width: WIDTH, height: HEIGHT };
  const card = { ...page, pixelWidth: 640 };
  save('backgrounds/main-menu/castle.jpg', page, (pen) =>
    // Takes seconds to render, so only when the picture is wanted.
    drawMainMenu(pen, { ...art, castle: renderPicture(CASTLE) }),
  );
  for (const [world, map] of [
    ['enchanted-forest', MAPS.forest],
    ['desert-kingdom', MAPS.desert],
    ['frozen-mountains', MAPS.snow],
    ['volcanic-fortress', MAPS.volcano],
  ]) {
    save(`backgrounds/${world}/map.jpg`, page, (pen) => drawCampaignMap(pen, art, map));
  }
  save('backgrounds/enchanted-forest/card.jpg', card, (pen) => drawForest(pen, art));
  save('backgrounds/desert-kingdom/card.jpg', card, drawDesert);
  save('backgrounds/frozen-mountains/card.jpg', card, drawMountains);
  save('backgrounds/volcanic-fortress/card.jpg', card, drawVolcano);
};
