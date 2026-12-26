/** The only place that names raw colors. Components use these tokens. */
const palette = {
  slate: '#2A2D32',
  slateDeep: '#16181B',
  slateLight: '#434850',
  bronze: '#A77B42',
  gold: '#C69A42',
  goldLight: '#E6C778',
  crimson: '#873E39',
  magicBlue: '#536C8C',
  frostBlue: '#8FC9E8',
  parchment: '#E9D9B5',
  parchmentLight: '#F6EBCF',
  stone: '#77736A',
  ink: '#2B2118',
  stoneDark: '#3A3B3D',
  white: '#FFFFFF',
} as const;

export const colors = {
  background: {
    primary: palette.slate,
    secondary: palette.slateLight,
    deep: palette.slateDeep,
    parchment: palette.parchment,
    parchmentLight: palette.parchmentLight,
    frame: palette.stoneDark,
    scrim: 'rgba(10, 12, 16, 0.72)',
    /** Dims artwork that should stay recognizable. */
    veil: 'rgba(10, 12, 16, 0.5)',
    /** Behind text that sits directly on artwork. */
    banner: 'rgba(22, 24, 28, 0.92)',
  },
  accent: {
    gold: palette.gold,
    goldLight: palette.goldLight,
  },
  border: {
    ink: palette.ink,
    gold: palette.bronze,
    subtle: '#6F747C',
  },
  status: {
    health: palette.crimson,
    healthBright: '#D9635A',
    magic: palette.magicBlue,
    frost: palette.frostBlue,
    success: '#5E9562',
    successLight: '#A6D977',
    warning: '#D69A3A',
    danger: '#B94B43',
    dangerLight: '#FFB3A8',
    disabled: palette.stone,
  },
  text: {
    primary: palette.white,
    secondary: palette.parchment,
    muted: '#C6BFAE',
    onGold: palette.ink,
    onParchment: '#3A2A1A',
    onParchmentMuted: '#6A5237',
  },
  effects: {
    highlight: 'rgba(255, 255, 255, 0.28)',
    lowlight: 'rgba(0, 0, 0, 0.28)',
    cooldown: 'rgba(10, 12, 16, 0.78)',
    mote: '#FFE9A8',
    shadow: 'rgba(0, 0, 0, 0.45)',
    /** Around the chosen tower card. */
    glow: 'rgba(255, 196, 64, 0.85)',
  },
  battlefield: {
    outline: '#1B1B1B',
    health: '#E8463A',
    arrow: '#F6EBCF',
    heroHealth: '#A6D977',
    range: '#FFF3C4',
    rangeFill: 'rgba(255, 243, 196, 0.16)',
    danger: '#FF7A66',
    dangerFill: 'rgba(255, 90, 70, 0.28)',
    boost: '#F2C14E',
    slow: '#9FE3FF',
    dust: '#EADBB8',
    /** Where freezing weather strikes. */
    frost: '#5CC4F2',
    frostFill: 'rgba(120, 205, 245, 0.36)',
    /** Earth pushed up by something that digs. */
    mound: '#5E3B20',
    moundLight: '#9A6A3C',
    /** The ground and the roads of each world, below their pictures. */
    terrain: {
      forest: {
        ground: '#5F8A36',
        sunlight: '#B9D46A',
        shade: '#26441A',
        roadEdge: '#5B4425',
        road: '#C79F68',
        roadLight: '#EED3A0',
      },
      desert: {
        ground: '#E0B473',
        sunlight: '#FFEBB8',
        shade: '#9A6431',
        roadEdge: '#6B3F20',
        road: '#A66E42',
        roadLight: '#D9A673',
      },
      snow: {
        ground: '#DCE9F2',
        sunlight: '#FFFFFF',
        shade: '#6B8BA6',
        roadEdge: '#4F5660',
        road: '#8E8680',
        roadLight: '#C4BFBB',
      },
      volcano: {
        ground: '#473D43',
        sunlight: '#8A5A48',
        shade: '#160F13',
        roadEdge: '#251C20',
        road: '#A08978',
        roadLight: '#D0B8A2',
      },
    },
  },
  /** Shots and hits, by tower ID. The towers themselves are pictures. */
  towers: {
    archer: palette.goldLight,
    mage: '#A65BE0',
    cannon: '#3A3A3A',
    frost: '#5FB4E0',
  },
} as const;
