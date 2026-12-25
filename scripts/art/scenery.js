const { createRandom, INK } = require('./kit');

const STONE = { colors: ['#C2BDAF', '#8B8577'], from: [0, 40], to: [0, 180] };

function drawTree(pen) {
  pen.oval(100, 182, 58, 14, '#16210F', { alpha: 0.4, blur: 5 });
  pen.shape('M 88 130 H 112 L 118 182 H 82 Z', '#6E4826');
  const crown =
    'M 100 18 C 122 10 142 24 144 42 C 166 44 178 66 168 84 C 178 104 162 126 142 124 C 130 142 104 142 96 130 ' +
    'C 76 142 52 134 50 116 C 28 114 20 90 32 76 C 24 54 42 38 60 42 C 64 24 82 14 100 18 Z';
  pen.shape(crown, { colors: ['#6FA34C', '#33602F'], from: [0, 18], to: [0, 136] });
  pen.inside(crown, () => {
    pen.oval(82, 52, 34, 22, '#8FC062', { alpha: 0.75 });
    pen.oval(136, 72, 20, 13, '#8FC062', { alpha: 0.55 });
    pen.oval(110, 128, 60, 18, '#234A26', { alpha: 0.45 });
  });
}

function drawPine(pen) {
  pen.oval(100, 184, 48, 12, '#16210F', { alpha: 0.4, blur: 5 });
  pen.shape('M 90 150 H 110 V 184 H 90 Z', '#5E3C20');
  const tiers = [
    'M 100 84 L 158 162 C 130 172 70 172 42 162 Z',
    'M 100 48 L 146 122 C 122 132 78 132 54 122 Z',
    'M 100 10 L 134 78 C 116 86 84 86 66 78 Z',
  ];
  for (const tier of tiers) {
    pen.shape(tier, { colors: ['#4F8A5A', '#24503A'], from: [60, 0], to: [150, 0] });
  }
  pen.line('M 92 34 L 78 68 M 86 74 L 68 112 M 80 116 L 60 152', '#7DB583', 5, { alpha: 0.7 });
}

function drawBush(pen) {
  pen.oval(60, 82, 44, 9, '#16210F', { alpha: 0.35, blur: 4 });
  const bush =
    'M 18 78 C 8 60 22 46 36 48 C 40 28 68 24 76 42 C 96 36 112 54 102 78 C 84 88 36 88 18 78 Z';
  pen.shape(bush, { colors: ['#79AE50', '#3C6B34'], from: [0, 30], to: [0, 86] }, 4);
  for (const [x, y] of [
    [40, 62],
    [64, 52],
    [84, 66],
  ])
    pen.oval(x, y, 5, 5, '#C9504A');
}

function drawRock(pen) {
  pen.oval(60, 84, 46, 9, '#16210F', { alpha: 0.35, blur: 4 });
  pen.shape('M 16 82 L 26 50 L 52 34 L 84 42 L 104 80 C 80 90 36 90 16 82 Z', STONE, 4);
  pen.fill('M 26 50 L 52 34 L 84 42 L 56 54 Z', '#DAD6CA');
  pen.line('M 56 54 L 50 84', '#6F6A5E', 4);
}

function drawMushrooms(pen) {
  const mushroom = (x, y, scale) =>
    pen.at(x, y, scale, () => {
      pen.shape('M -8 0 H 8 L 10 26 H -10 Z', '#F1EAD6', 4);
      pen.shape('M -30 2 C -26 -34 26 -34 30 2 C 16 8 -16 8 -30 2 Z', '#C9504A', 4);
      pen.oval(-10, -12, 5, 4, '#FFF6DC');
      pen.oval(10, -8, 4, 3, '#FFF6DC');
    });
  mushroom(44, 54, 1);
  mushroom(84, 66, 0.7);
}

function drawFlowers(pen) {
  pen.line(
    'M 30 86 C 34 70 32 62 30 52 M 60 90 C 60 74 64 66 62 58 M 88 84 C 86 72 90 66 90 56',
    '#3C6B34',
    4,
  );
  for (const [x, y, color] of [
    [30, 46, '#F3E6B0'],
    [62, 52, '#D9A8FF'],
    [90, 50, '#F3E6B0'],
  ]) {
    for (let petal = 0; petal < 5; petal++) {
      const angle = (petal / 5) * Math.PI * 2;
      pen.oval(x + Math.cos(angle) * 8, y + Math.sin(angle) * 8, 6, 6, color);
    }
    pen.oval(x, y, 5, 5, '#C69A42');
  }
}

function drawTuft(pen) {
  pen.line(
    'M 40 60 C 38 46 32 38 26 34 M 48 60 C 48 42 50 34 52 26 M 56 60 C 58 48 64 42 72 38',
    '#48753A',
    6,
  );
}

/** A raised stone foundation with a hammer mark: clearly a place to build. */
function drawPad(pen, isHighlighted) {
  if (isHighlighted) pen.oval(110, 108, 104, 76, '#FFE08A', { alpha: 0.6, blur: 12 });
  pen.oval(110, 124, 90, 54, '#16210F', { alpha: 0.35, blur: 6 });
  const rim = isHighlighted
    ? { colors: ['#F7DF97', '#B98527'], from: [0, 50], to: [0, 170] }
    : STONE;
  pen.shape('M 24 102 C 24 40 196 40 196 102 V 116 C 196 178 24 178 24 116 Z', rim, 6);
  pen.fill(
    'M 24 102 C 24 40 196 40 196 102 C 196 162 24 162 24 102 Z',
    isHighlighted ? '#E6C778' : '#A7A293',
  );
  pen.oval(110, 101, 66, 36, isHighlighted ? '#8A6A2C' : '#6B665A');
  pen.oval(110, 104, 63, 33, isHighlighted ? '#A07C36' : '#7F7A6C');
  pen.line('M 40 66 L 58 80 M 180 66 L 162 80 M 34 128 L 56 118 M 186 128 L 164 118', INK, 3, {
    alpha: 0.5,
  });
  pen.line('M 110 82 V 122 M 86 102 H 134', INK, 17);
  pen.line('M 110 82 V 122 M 86 102 H 134', '#FFF6DC', 9);
}

/** Where ground enemies come from. */
function drawCave(pen) {
  pen.oval(120, 196, 104, 18, '#16210F', { alpha: 0.4, blur: 6 });
  pen.shape(
    'M 14 196 L 24 124 L 50 74 L 84 38 L 128 28 L 170 46 L 204 92 L 226 196 Z',
    { colors: ['#8E8A80', '#4E4B45'], from: [0, 30], to: [0, 196] },
    6,
  );
  pen.fill('M 50 74 L 84 38 L 128 28 L 118 60 L 76 88 Z', '#AFAA9D');
  pen.shape('M 58 198 C 54 100 186 100 182 198 Z', '#15100C', 5);
  pen.oval(100, 158, 8, 6, '#FFB347');
  pen.oval(126, 158, 8, 6, '#FFB347');
  pen.fill(
    'M 74 122 L 84 146 L 94 114 Z M 112 108 L 122 136 L 132 109 Z M 150 116 L 156 144 L 166 128 Z',
    '#8E8A80',
  );
}

/** The kingdom's gate, which the player defends. */
function drawGate(pen) {
  pen.oval(120, 214, 112, 18, '#16210F', { alpha: 0.4, blur: 6 });
  pen.shape('M 52 92 H 188 V 212 H 52 Z', STONE);
  pen.shape('M 82 214 V 158 C 82 112 158 112 158 158 V 214 Z', '#3A2413', 5);
  pen.line(
    'M 101 132 V 212 M 120 124 V 212 M 139 132 V 212 M 84 160 H 156 M 84 188 H 156',
    '#8E5E33',
    6,
  );
  for (const x of [50, 82, 114, 146, 168]) pen.shape(`M ${x} 74 h 22 v 22 h -22 Z`, STONE, 4);
  for (const x of [14, 172]) {
    pen.shape(`M ${x} 88 h 54 v 126 h -54 Z`, STONE);
    pen.shape(`M ${x - 6} 88 h 66 l -33 -58 Z`, {
      colors: ['#3F70BF', '#1D3D73'],
      from: [0, 30],
      to: [0, 90],
    });
    pen.fill(`M ${x + 21} 116 h 12 v 26 h -12 Z`, INK);
  }
  pen.shape('M 104 96 H 136 V 128 L 120 142 L 104 128 Z', '#D9A945', 4);
}

/** Tiles without a visible seam, because every plank ends at the edge. */
function drawWood(pen) {
  const random = createRandom(7);
  const planks = ['#5B3D24', '#543820', '#604228', '#573A22'];
  planks.forEach((color, index) => {
    const y = index * 32;
    pen.fill(`M 0 ${y} H 256 V ${y + 32} H 0 Z`, color);
    for (let grain = 0; grain < 4; grain++) {
      const grainY = y + 6 + random() * 20;
      pen.line(`M 0 ${grainY} C 80 ${grainY + 4} 170 ${grainY - 4} 256 ${grainY}`, '#3E2815', 1.4, {
        alpha: 0.5,
      });
    }
    pen.fill(`M 0 ${y} H 256 V ${y + 1.5} H 0 Z`, '#7B5635', { alpha: 0.8 });
    pen.fill(`M 0 ${y + 30} H 256 V ${y + 32} H 0 Z`, '#2B1A0D');
  });
}

const SCENERY = {
  tree: [200, 200, 180, drawTree],
  pine: [200, 200, 180, drawPine],
  bush: [120, 100, 100, drawBush],
  rock: [120, 100, 100, drawRock],
  mushrooms: [120, 100, 80, drawMushrooms],
  flowers: [120, 100, 80, drawFlowers],
  tuft: [96, 72, 64, drawTuft],
  cave: [240, 220, 240, drawCave],
  gate: [240, 240, 240, drawGate],
  pad: [220, 190, 180, (pen) => drawPad(pen, false)],
  'pad-open': [220, 190, 180, (pen) => drawPad(pen, true)],
};

module.exports = function saveScenery({ save }) {
  for (const [id, [width, height, pixelWidth, draw]] of Object.entries(SCENERY)) {
    save(`scenery/${id}.png`, { width, height, pixelWidth }, draw);
  }
  save('ui/panels/wood.png', { width: 256, height: 128 }, drawWood);
};

Object.assign(module.exports, { drawTree, drawPine, drawGate });
