const { createRandom } = require('./kit');
const { drawPine, drawTree } = require('./scenery');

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

function drawMainMenu(pen) {
  const random = createRandom(11);
  pen.fill(FULL, sky('#2C5566', '#7FA08A', '#F2C877', '#F6DDA4'));
  pen.oval(1120, 470, 420, 420, '#FFE9B0', { alpha: 0.75, blur: 90 });
  pen.oval(1120, 470, 80, 80, '#FFF6DA', { blur: 6 });
  for (const [x, y, size] of [
    [300, 170, 130],
    [640, 110, 90],
    [1380, 190, 120],
  ]) {
    pen.oval(x, y, size * 1.5, size * 0.16, '#FFF1CC', { alpha: 0.5, blur: 9 });
    pen.oval(x + size * 0.5, y - 18, size * 0.8, size * 0.14, '#FFF1CC', { alpha: 0.5, blur: 9 });
  }
  pen.fill(createRidge(random, 560, 220, 240), '#7E9C90');
  pen.fill(createRidge(random, 610, 150, 190), '#5D8074');
  pen.fill(
    'M 700 720 C 860 560 980 540 1130 540 C 1290 540 1440 590 1640 720 V 920 H 700 Z',
    '#48705A',
  );
  pen.at(1130, 560, 1, () =>
    drawCastle(pen, { wall: '#D9CBA9', shade: '#9C8E78', roof: '#3A5F93', light: '#FFD36B' }),
  );
  pen.fill(createRidge(random, 690, 70, 260, true), '#3F6A4C');
  drawPineRow(pen, random, 720, 110, '#35604A');
  pen.fill(createRidge(random, 830, 50, 320, true), '#2E5238');
  pen.fill(
    'M 1100 560 C 1150 620 980 650 1010 710 C 1040 770 860 800 800 920 H 1130 C 1130 830 1220 780 1140 710 C 1080 660 1200 620 1160 560 Z',
    { colors: ['#E3C893', '#B08B55'], from: [0, 560], to: [0, 900] },
  );
  for (const [x, y, scale, isPine] of [
    [30, 560, 1.9, true],
    [230, 640, 1.5, false],
    [430, 690, 1.2, true],
    [1390, 610, 1.5, true],
    [1530, 540, 1.9, false],
    [1260, 710, 1, false],
    [640, 730, 1, false],
  ]) {
    pen.at(x - 100 * scale, y, scale, () => (isPine ? drawPine(pen) : drawTree(pen)));
  }
  pen.fill(FULL, { colors: ['#14251C00', '#14251CB0'], from: [0, 520], to: [0, HEIGHT] });
}

function drawForest(pen) {
  const random = createRandom(21);
  pen.fill(FULL, sky('#3E6F5C', '#8DB57C', '#DDE2A2'));
  pen.oval(800, 420, 460, 340, '#FFF6C4', { alpha: 0.6, blur: 80 });
  drawPineRow(pen, random, 560, 330, '#7BA57F');
  drawPineRow(pen, random, 650, 280, '#4F8262');
  pen.fill('M 0 660 C 400 600 1200 600 1600 660 V 920 H 0 Z', '#5E8C4A');
  pen.fill('M 760 620 C 860 680 560 740 640 920 H 1080 C 900 780 1010 690 850 620 Z', '#D2B07A');
  for (const [x, y, scale, isPine] of [
    [150, 300, 2.8, false],
    [420, 440, 1.9, true],
    [1230, 420, 2, true],
    [1480, 290, 2.9, false],
  ]) {
    pen.at(x - 100 * scale, y, scale, () => (isPine ? drawPine(pen) : drawTree(pen)));
  }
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

/** Seen from above, with a clear middle for the level markers. */
function drawCampaignMap(pen) {
  const random = createRandom(61);
  pen.fill(FULL, { colors: ['#6E9A55', '#4B7842'], center: [800, 450], radius: 950 });
  for (let patch = 0; patch < 36; patch++) {
    const color = random() > 0.5 ? '#7DAA5F' : '#467340';
    pen.oval(random() * WIDTH, random() * HEIGHT, 60 + random() * 90, 26 + random() * 34, color, {
      alpha: 0.35,
      blur: 12,
    });
  }
  const river = 'M 1010 -20 C 960 160 1120 260 1050 430 C 990 580 1130 700 1080 920';
  pen.line(river, '#3E6B4A', 78);
  pen.line(river, '#5F95B0', 60);
  pen.line(river, '#8FC1D6', 12, { alpha: 0.6 });
  const trees = [];
  for (let attempt = 0; attempt < 700; attempt++) {
    const x = random() * 1700 - 50;
    const y = random() * 960 - 60;
    const isEdge = x < 90 || x > 1510 || y < 90 || y > 770;
    if (isEdge && trees.every((tree) => Math.hypot(tree.x - x, tree.y - y) > 62))
      trees.push({ x, y });
  }
  trees.sort((a, b) => a.y - b.y);
  trees.forEach(({ x, y }, index) =>
    pen.at(x - 80, y - 80, 0.8, () => (index % 3 === 0 ? drawTree(pen) : drawPine(pen))),
  );
}

module.exports = function saveBackgrounds({ save }) {
  const page = { width: WIDTH, height: HEIGHT };
  const card = { ...page, pixelWidth: 640 };
  save('backgrounds/main-menu/castle.png', page, drawMainMenu);
  save('backgrounds/enchanted-forest/map.png', page, drawCampaignMap);
  save('backgrounds/enchanted-forest/card.png', card, drawForest);
  save('backgrounds/desert-kingdom/card.png', card, drawDesert);
  save('backgrounds/frozen-mountains/card.png', card, drawMountains);
  save('backgrounds/volcanic-fortress/card.png', card, drawVolcano);
};
