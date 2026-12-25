/** The surfaces shared by every model, so the whole game looks like one place. */
const { material, patterns } = require('./sculpt');

const { bark, leaves, mottled, swirl, wood } = patterns;

module.exports = {
  stone: (pattern) => material('#A9A08F', { pattern }),
  paleStone: (pattern) => material('#C4B9A3', { pattern }),
  darkStone: (pattern) => material('#6F6C6B', { pattern }),
  rock: material('#8D8A84', { pattern: mottled(9, 0.7, 3) }),
  mossyRock: material('#7F7E78', {
    pattern: mottled(9, 0.7, 3),
    tip: '#66803F',
    tipAt: [44, 78],
  }),
  wood: material('#9A6334', { pattern: wood(11, 'y') }),
  beam: material('#7C4C27', { pattern: wood(30, 'y') }),
  plank: material('#9A6334', { pattern: wood(11, 'x') }),
  darkWood: material('#5A3719', { pattern: wood(9, 'y') }),
  bark: material('#7A5232', { pattern: bark(5) }),
  gold: material('#C98718', { shine: 0.8, gloss: 24, metal: 0.75 }),
  steel: material('#75859B', { shine: 0.9, gloss: 34, metal: 0.72 }),
  darkSteel: material('#4C535E', { shine: 0.8, gloss: 26, metal: 0.6 }),
  /** Loose blocks, each cut from slightly different stone. */
  blocks: ['#A79D8B', '#918E8A', '#B8A98D', '#9B9385'].map((color) =>
    material(color, { pattern: mottled(7, 0.5, 1.6) }),
  ),
  bronze: material('#B5642A', { shine: 0.85, gloss: 26, metal: 0.65 }),
  rope: material('#B08D58', { pattern: mottled(3, 0.5, 1) }),
  parchment: material('#E8D6A8', { pattern: mottled(8, 0.3, 0.4) }),
  grass: material('#4F7F28', { pattern: mottled(4, 0.5, 0.6), tip: '#9CC848', tipAt: [0, 14] }),
  snow: material('#DCEEFA', { pattern: mottled(7, 0.2, 1), shine: 0.4 }),
  ember: material('#FFB03A', { glow: 1.5 }),
  iron: material('#5B4A3E', { shine: 0.6, gloss: 20, metal: 0.45 }),
  blue: material('#2455B8', { pattern: mottled(10, 0.25), shine: 0.18 }),
  darkBlue: material('#1B3873', { pattern: mottled(10, 0.25), shine: 0.18 }),
  red: material('#A82A25', { pattern: mottled(10, 0.25), shine: 0.18 }),
  leather: material('#6B4226', { pattern: mottled(7, 0.4, 0.8), shine: 0.2 }),
  cloth: material('#7D6648', { pattern: mottled(6, 0.4, 0.8) }),
  bone: material('#E3D8BC', { pattern: mottled(9, 0.35, 0.6), shine: 0.25 }),
  black: material('#14100E', { shine: 0.3 }),
  void: material('#0B0807', { shine: 0 }),
  skin: material('#E2A778', { shine: 0.2, gloss: 14 }),
  hair: material('#D9A13B', { pattern: patterns.bark(3), shine: 0.4 }),
  leaves: (color, tip, tipAt) => material(color, { pattern: leaves(5), tip, tipAt, shine: 0.1 }),
  ice: material('#1B7FD6', {
    shine: 0.8,
    gloss: 50,
    glow: 0.3,
    tip: '#8FDCFF',
    tipAt: [0, 60],
  }),
  magic: material('#3D6BFF', {
    pattern: swirl(13),
    glow: 0.95,
    shine: 0.8,
    gloss: 30,
    tip: '#A66BFF',
    tipAt: [-6, 20],
  }),
  violet: material('#8A3CF0', { glow: 0.95, shine: 1, gloss: 30 }),
  fire: material('#FF6A12', { glow: 1.5 }),
  window: material('#4C9DFF', { glow: 1.4 }),
};
