import { GrenzeGotisch_700Bold } from '@expo-google-fonts/grenze-gotisch/700Bold';
import { Signika_400Regular } from '@expo-google-fonts/signika/400Regular';
import { Signika_600SemiBold } from '@expo-google-fonts/signika/600SemiBold';
import { Signika_700Bold } from '@expo-google-fonts/signika/700Bold';
import type { TextStyle } from 'react-native';

/** Bundled with the app, so they also load offline. */
export const fontFiles = {
  'GrenzeGotisch-Bold': GrenzeGotisch_700Bold,
  'Signika-Regular': Signika_400Regular,
  'Signika-SemiBold': Signika_600SemiBold,
  'Signika-Bold': Signika_700Bold,
};

type FontFamily = keyof typeof fontFiles;

function font(fontFamily: FontFamily, fontSize: number, lineHeight: number): TextStyle {
  return { fontFamily, fontSize, lineHeight };
}

/** Blackletter for names and headings only. Everything the player must read fast is Signika. */
export const typography = {
  gameTitle: font('GrenzeGotisch-Bold', 58, 56),
  screenTitle: font('GrenzeGotisch-Bold', 34, 38),
  panelTitle: font('GrenzeGotisch-Bold', 25, 29),
  cardTitle: font('Signika-SemiBold', 17, 21),
  body: font('Signika-Regular', 16, 22),
  button: font('Signika-SemiBold', 17, 21),
  counter: { ...font('Signika-Bold', 17, 21), fontVariant: ['tabular-nums'] },
  label: font('Signika-SemiBold', 14, 18),
  small: font('Signika-SemiBold', 12, 15),
} as const satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof typography;

/** Large system text still grows the battle controls, but not beyond the space they have. */
export const MAX_HUD_FONT_SCALE = 1.2;
/** Headings are already large. */
export const MAX_TITLE_FONT_SCALE = 1.15;
