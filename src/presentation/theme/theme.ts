export const colors = {
  background: '#1F2A24',
  surface: '#2E3D34',
  border: '#8FA596',
  text: '#F6F1E1',
  textMuted: '#C9D3C5',
  accent: '#F2C14E',
  accentText: '#2A2112',
  grass: '#5E8C4A',
  roadEdge: '#7A5C38',
  road: '#D2B07A',
  padFill: '#8A8F98',
  padEdge: '#33373D',
  padMark: '#FFFFFF',
  hero: '#2F5DA8',
  danger: '#FF7A66',
  dangerFill: 'rgba(255, 90, 70, 0.28)',
  bannerFill: 'rgba(31, 42, 36, 0.9)',
  rangeFill: 'rgba(255, 255, 255, 0.18)',
} as const;

export const spacing = { sm: 8, md: 16, lg: 24 } as const;
export const MIN_TOUCH_SIZE = 48;
/** Large system text still grows the battle controls, but not beyond the space they have. */
export const MAX_HUD_FONT_SCALE = 1.3;
export const MAX_CONTENT_WIDTH = 760;
