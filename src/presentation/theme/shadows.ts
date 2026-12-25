import { colors } from './colors';

/** Bevels make controls look carved and raised. Old Android versions simply skip them. */
export const shadows = {
  raised: `inset 0px 2px 0px ${colors.effects.highlight}, inset 0px -4px 0px ${colors.effects.lowlight}`,
  pressed: `inset 0px 3px 0px ${colors.effects.lowlight}`,
  panel: `0px 6px 14px ${colors.effects.shadow}`,
  glow: `0px 0px 10px 2px ${colors.effects.glow}`,
  sunken: `inset 0px 2px 4px ${colors.effects.lowlight}`,
} as const;

/** Keeps text readable on top of artwork. */
export const textOutline = {
  textShadowColor: colors.border.ink,
  textShadowOffset: { width: 0, height: 2 },
  textShadowRadius: 3,
} as const;
