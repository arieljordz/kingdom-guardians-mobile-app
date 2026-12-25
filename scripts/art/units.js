const { INK } = require('./kit');

/** Units face right on a 200 x 200 grid, with their feet at y = 184. */
const GRID = { width: 200, height: 200, pixelWidth: 160 };
const STEEL = { colors: ['#EEF2F6', '#8794A3'], from: [60, 40], to: [150, 170] };
const TEETH = '#FFF6DC';
const GOLD = '#D9A945';

function drawShadow(pen, width = 48, y = 184) {
  pen.oval(100, y, width, 13, '#16210F', { alpha: 0.4, blur: 4 });
}

function drawEyes(pen, points, color, radius = 7) {
  for (const [x, y] of points) {
    pen.oval(x, y, radius, radius, color);
    pen.oval(x + 2, y, radius * 0.45, radius * 0.6, INK);
  }
}

/** A line with a dark edge, for limbs and handles. */
function drawRod(pen, svg, color, width) {
  pen.line(svg, INK, width + 9);
  pen.line(svg, color, width);
}

function drawGoblin(pen) {
  drawShadow(pen);
  pen.shape('M 78 150 H 96 V 184 H 72 Z M 106 150 H 124 L 130 184 H 106 Z', '#5B3B22');
  pen.shape('M 70 112 C 80 100 122 100 130 112 L 136 160 H 64 Z', '#8A5A2E');
  pen.line('M 66 146 H 134', '#3D2614', 9);
  pen.fill('M 95 139 H 109 V 153 H 95 Z', GOLD);
  pen.shape('M 132 118 L 158 134 L 150 146 L 126 134 Z', '#6FA53A');
  pen.shape('M 150 132 L 188 96 L 178 128 L 160 146 Z', '#D5DBE1', 4);
  pen.shape('M 66 66 L 8 42 C 14 74 34 96 66 98 Z', '#6FA53A');
  pen.fill('M 58 74 L 24 56 C 30 76 42 86 58 90 Z', '#C47B6B');
  pen.shape('M 134 66 L 192 42 C 186 74 166 96 134 98 Z', '#6FA53A');
  pen.fill('M 142 74 L 176 56 C 170 76 158 86 142 90 Z', '#C47B6B');
  pen.shape('M 100 26 C 146 26 150 70 138 94 C 126 116 74 116 62 94 C 50 70 54 26 100 26 Z', {
    colors: ['#93C74E', '#5C9032'],
    from: [0, 30],
    to: [0, 112],
  });
  drawEyes(
    pen,
    [
      [84, 68],
      [120, 68],
    ],
    '#FFE45C',
    11,
  );
  pen.line('M 68 52 L 94 62 M 136 52 L 110 62', INK, 6);
  pen.fill('M 98 78 L 116 86 L 98 90 Z', '#4B7A28');
  pen.line('M 80 98 C 94 106 112 106 124 96', INK, 5);
  pen.fill('M 88 100 L 93 90 L 98 103 Z M 110 103 L 115 91 L 120 99 Z', TEETH);
}

function drawSkeleton(pen) {
  const bone = '#F1EAD6';
  drawShadow(pen, 40);
  drawRod(pen, 'M 90 146 L 84 182 M 110 146 L 118 182', bone, 10);
  pen.shape('M 74 108 C 84 98 118 98 128 108 L 120 150 H 82 Z', '#4A3F4F');
  pen.line('M 82 116 H 120 M 84 128 H 118 M 87 140 H 115 M 101 106 V 150', bone, 6);
  drawRod(pen, 'M 126 112 L 148 132', bone, 10);
  pen.shape('M 142 134 L 176 58 L 186 52 L 186 66 L 154 142 Z', '#B9B2A4', 4);
  pen.line('M 136 126 L 162 142', '#7A4F2A', 9);
  pen.shape('M 74 112 C 42 108 32 132 40 156 C 62 164 78 150 78 130 Z', '#7D5A3A');
  pen.ball(58, 134, 7, '#B9B2A4', 3);
  const skull =
    'M 100 22 C 142 22 150 60 138 82 L 128 88 V 104 H 74 V 88 L 64 82 C 50 60 58 22 100 22 Z';
  pen.shape(skull, { colors: ['#FFFBEF', '#CFC5AB'], from: [0, 24], to: [0, 104] });
  pen.oval(83, 64, 13, 14, INK);
  pen.oval(119, 64, 13, 14, INK);
  pen.oval(85, 65, 5, 5, '#FF7B4A');
  pen.oval(121, 65, 5, 5, '#FF7B4A');
  pen.fill('M 101 76 L 107 87 H 95 Z', INK);
  pen.line('M 86 94 V 103 M 96 94 V 103 M 106 94 V 103 M 116 94 V 103', INK, 4);
}

function drawOrc(pen) {
  const skin = { colors: ['#A3A852', '#666F2C'], from: [0, 40], to: [0, 160] };
  drawShadow(pen, 58);
  pen.shape('M 66 146 H 96 V 184 H 60 Z M 106 146 H 136 L 142 184 H 106 Z', '#4A3524');
  pen.shape('M 48 98 C 64 80 138 80 154 98 L 148 160 H 54 Z', '#7E3F2C');
  pen.shape('M 72 92 H 130 L 122 146 H 80 Z', '#7D8790');
  pen.line('M 101 94 V 144 M 78 116 H 124', '#4F5860', 5);
  pen.shape('M 150 104 C 172 108 178 126 172 142 L 154 142 Z', skin);
  drawRod(pen, 'M 164 170 L 176 62', '#8E5E33', 8);
  const axe = 'M 170 54 C 196 48 202 86 184 104 L 172 94 Z M 172 58 L 154 50 L 152 86 L 168 90 Z';
  pen.shape(axe, STEEL, 4);
  pen.shape('M 52 104 C 28 108 22 128 28 146 L 48 146 Z', skin);
  const shoulders =
    'M 34 102 C 36 78 68 74 78 92 L 72 112 H 38 Z M 124 92 C 134 74 166 78 168 102 L 164 112 H 130 Z';
  pen.shape(shoulders, '#5F6871');
  pen.shape('M 48 84 L 54 62 L 62 82 Z M 140 82 L 148 62 L 154 84 Z', '#E8DFC4', 3);
  pen.shape('M 100 26 C 136 26 142 56 136 80 C 130 104 72 104 66 80 C 60 56 64 26 100 26 Z', skin);
  pen.shape('M 66 52 C 66 14 136 14 136 52 L 120 44 H 82 Z', '#5F6871', 4);
  drawEyes(
    pen,
    [
      [86, 60],
      [118, 60],
    ],
    '#FFCF4A',
    7,
  );
  pen.line('M 74 50 L 94 56 M 128 50 L 110 56', INK, 6);
  pen.line('M 82 86 C 94 80 112 80 122 86', INK, 5);
  pen.shape('M 80 90 L 82 68 L 91 87 Z M 113 87 L 122 68 L 124 90 Z', TEETH, 2);
}

function drawTroll(pen) {
  const skin = { colors: ['#9DB4CE', '#546A86'], from: [0, 20], to: [0, 180] };
  drawShadow(pen, 72);
  pen.shape('M 56 146 H 92 V 184 H 48 Z M 108 146 H 144 L 152 184 H 108 Z', skin);
  pen.shape(
    'M 40 78 C 60 48 142 48 162 78 C 176 116 160 160 140 162 H 60 C 40 160 26 116 40 78 Z',
    skin,
  );
  pen.fill(
    'M 66 112 C 76 96 126 96 136 112 C 140 140 126 154 100 154 C 74 154 62 140 66 112 Z',
    '#B9C9D9',
  );
  pen.shape('M 50 144 H 150 L 144 170 L 126 160 L 108 174 L 90 160 L 72 172 L 56 162 Z', '#7A4F2A');
  drawRod(pen, 'M 170 164 L 176 78', '#8E5E33', 18);
  pen.shape('M 154 52 L 142 44 L 160 42 Z M 174 36 L 180 20 L 188 38 Z', '#E8DFC4', 3);
  pen.shape('M 156 78 C 152 34 200 30 196 74 C 196 92 160 96 156 78 Z', '#9A693A');
  pen.shape('M 152 86 C 182 96 188 126 180 146 C 166 154 154 146 154 128 Z', skin);
  pen.shape('M 48 86 C 18 96 10 134 18 156 C 32 166 46 156 48 134 Z', skin);
  pen.shape('M 74 34 C 78 6 90 20 96 8 C 102 22 116 4 126 34 Z', '#3B4A3A', 4);
  pen.shape('M 100 24 C 136 24 142 50 136 72 C 130 96 70 96 64 72 C 58 50 64 24 100 24 Z', skin);
  drawEyes(
    pen,
    [
      [86, 54],
      [118, 54],
    ],
    '#F5E9A0',
    7,
  );
  pen.line('M 72 43 H 130', '#3E516A', 8);
  pen.shape('M 102 52 C 116 60 118 74 104 76 C 92 76 92 62 102 52 Z', '#7D94B0', 3);
  pen.line('M 78 82 C 92 88 112 88 124 80', INK, 5);
  pen.fill('M 82 84 L 84 70 L 92 86 Z', TEETH);
}

function drawFlyingMonster(pen) {
  pen.oval(100, 188, 34, 8, '#16210F', { alpha: 0.35, blur: 4 });
  const skin = { colors: ['#C583DB', '#6D3A85'], from: [0, 30], to: [0, 130] };
  const drawWing = () => {
    pen.shape(
      'M 84 92 C 60 40 26 30 6 34 C 18 50 14 64 8 78 C 24 74 34 82 36 98 C 50 90 62 98 66 114 Z',
      skin,
    );
    pen.line('M 80 92 L 12 38 M 78 96 L 14 74 M 76 100 L 40 94', '#4D2760', 4);
  };
  drawWing();
  pen.at(200, 0, 1, drawWing, { flip: true });
  pen.shape(
    'M 96 140 C 92 168 118 170 128 156 L 140 164 L 132 144 C 122 154 112 150 114 138 Z',
    '#7F4897',
    4,
  );
  pen.shape(
    'M 100 76 C 128 76 134 104 126 126 C 118 150 82 150 74 126 C 66 104 72 76 100 76 Z',
    skin,
  );
  pen.oval(100, 118, 16, 20, '#E3B7E8');
  pen.shape('M 74 56 L 66 24 L 90 42 Z M 126 56 L 134 24 L 110 42 Z', '#E8DFC4', 4);
  pen.shape('M 100 36 C 130 36 136 62 128 80 C 118 98 82 98 72 80 C 64 62 70 36 100 36 Z', skin);
  drawEyes(
    pen,
    [
      [87, 62],
      [115, 62],
    ],
    '#FFE45C',
    9,
  );
  pen.line('M 74 50 L 94 57 M 128 50 L 108 57', INK, 5);
  pen.fill('M 86 78 L 92 92 L 97 78 Z M 105 78 L 110 92 L 116 78 Z', TEETH);
}

function drawForestGuardian(pen) {
  const bark = { colors: ['#A87748', '#5C3B1F'], from: [40, 0], to: [165, 0] };
  drawShadow(pen, 80, 182);
  const roots =
    'M 66 138 L 92 142 L 88 172 L 98 186 H 74 L 66 178 L 54 188 H 36 L 56 168 Z ' +
    'M 108 142 L 134 138 L 146 168 L 166 188 H 146 L 136 178 L 126 186 H 104 L 112 172 Z';
  pen.shape(roots, bark);
  const arm =
    'M 52 84 C 34 88 20 104 16 128 L 4 142 L 18 142 L 16 160 L 30 146 L 40 158 L 42 138 C 44 122 52 116 62 112 Z';
  pen.shape(arm, bark);
  pen.at(200, 0, 1, () => pen.shape(arm, '#6E4826'), { flip: true });
  const trunk =
    'M 58 60 C 70 48 130 48 142 60 C 156 90 150 130 140 156 C 116 166 84 166 60 156 C 50 130 44 90 58 60 Z';
  pen.shape(trunk, bark);
  pen.inside(trunk, () => {
    pen.line('M 70 142 C 74 150 72 156 78 166 M 100 142 C 98 150 104 156 100 166', '#3E2712', 5);
    pen.line('M 130 142 C 124 148 130 156 122 166 M 56 104 C 62 110 60 118 64 126', '#3E2712', 5);
  });
  const leaves =
    'M 100 4 C 116 0 130 8 132 18 C 150 14 164 26 160 42 C 172 52 164 70 150 70 C 140 80 124 76 118 68 ' +
    'C 108 76 92 76 82 68 C 74 78 58 80 50 70 C 36 70 28 52 40 42 C 36 26 50 14 68 18 C 72 8 84 0 100 4 Z';
  pen.shape(leaves, { colors: ['#8CC45E', '#35662F'], from: [0, 4], to: [0, 76] });
  for (const [x, y] of [
    [64, 34],
    [96, 20],
    [128, 34],
    [82, 52],
    [116, 54],
  ]) {
    pen.oval(x, y, 13, 8, '#B4DE7C', { alpha: 0.7 });
  }
  for (const x of [78, 122]) pen.oval(x, 92, 17, 17, '#C6FF6B', { alpha: 0.6, blur: 6 });
  pen.fill('M 64 84 L 92 94 C 90 104 68 104 64 84 Z', '#EAFFA8');
  pen.fill('M 136 84 L 108 94 C 110 104 132 104 136 84 Z', '#EAFFA8');
  pen.fill(
    'M 74 122 L 84 114 L 92 122 L 100 114 L 108 122 L 116 114 L 126 122 C 118 138 82 138 74 122 Z',
    '#23150A',
  );
}

function drawHelmet(pen) {
  // The plume sits behind the helmet.
  pen.shape('M 92 30 C 78 -2 30 4 20 44 C 38 32 52 40 60 60 Z', {
    colors: ['#D05F55', '#7E2C28'],
    from: [20, 0],
    to: [90, 50],
  });
  const helmet =
    'M 100 20 C 140 20 146 52 142 78 L 132 100 C 116 110 84 110 68 100 L 58 78 C 54 52 60 20 100 20 Z';
  pen.shape(helmet, STEEL);
  pen.inside(helmet, () => pen.fill('M 54 20 H 76 V 112 H 54 Z', '#6E7B8A', { alpha: 0.35 }));
  pen.fill('M 74 57 H 138 V 71 H 114 V 97 H 104 V 71 H 74 Z', INK);
  pen.line('M 63 49 C 86 42 118 42 141 49', GOLD, 8);
  pen.line('M 100 23 V 42', GOLD, 8);
}

function drawSirAldric(pen) {
  drawShadow(pen, 50);
  pen.shape('M 66 106 C 46 124 42 156 50 176 L 84 168 V 108 Z', '#873E39');
  pen.shape('M 78 150 H 98 V 184 H 72 Z M 106 150 H 126 L 132 184 H 106 Z', STEEL);
  pen.shape('M 70 108 C 84 98 122 98 134 108 L 138 160 H 66 Z', '#2F5DA8');
  pen.fill('M 102 102 C 118 101 128 104 134 108 L 138 160 H 102 Z', '#1D3D73');
  pen.line('M 66 146 H 138', GOLD, 9);
  pen.shape('M 138 116 L 158 124 L 156 142 L 134 136 Z', STEEL, 4);
  pen.shape('M 152 122 L 166 34 L 173 22 L 178 36 L 166 124 Z', '#F4F8FB', 4);
  drawRod(pen, 'M 142 118 L 178 126', GOLD, 6);
  drawHelmet(pen);
  const shield =
    'M 0 -36 C 12 -28 24 -28 34 -30 V -2 C 34 18 18 30 0 38 C -18 30 -34 18 -34 -2 V -30 C -24 -28 -12 -28 0 -36 Z';
  pen.at(60, 140, 1, () => pen.shape(shield, GOLD));
  pen.at(60, 140, 0.78, () => pen.fill(shield, '#2F5DA8'));
  pen.fill(
    'M 48 126 H 53 V 131 H 57 V 126 H 63 V 131 H 67 V 126 H 72 V 138 L 69 141 V 154 H 51 V 141 L 48 138 Z',
    '#F6F1E1',
  );
}

function drawPortrait(pen) {
  pen.fill('M 0 0 H 200 V 200 H 0 Z', {
    colors: ['#6F8FB0', '#2C4560'],
    from: [0, 0],
    to: [0, 200],
  });
  pen.oval(100, 80, 92, 92, '#E6C778', { alpha: 0.28, blur: 22 });
  pen.shape('M 14 204 C 18 150 60 140 100 140 C 142 140 184 150 188 204 Z', STEEL);
  pen.shape('M 66 144 H 136 L 126 206 H 76 Z', '#2F5DA8');
  pen.at(-22, 8, 1.24, () => drawHelmet(pen));
}

const ENEMIES = {
  goblin: drawGoblin,
  skeleton: drawSkeleton,
  orc: drawOrc,
  troll: drawTroll,
  'flying-monster': drawFlyingMonster,
  'forest-guardian': drawForestGuardian,
};

module.exports = function saveUnits({ save }) {
  for (const [id, draw] of Object.entries(ENEMIES)) {
    const pixelWidth = id === 'forest-guardian' ? 320 : GRID.pixelWidth;
    save(`enemies/${id}.png`, { ...GRID, pixelWidth }, draw);
  }
  save('heroes/sir-aldric/unit.png', GRID, drawSirAldric);
  save('heroes/sir-aldric/portrait.png', { ...GRID, pixelWidth: 256 }, drawPortrait);
};
