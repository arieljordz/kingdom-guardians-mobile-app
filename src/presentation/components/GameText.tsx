import type { ReactNode } from 'react';
import { StyleSheet, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import {
  colors,
  MAX_HUD_FONT_SCALE,
  MAX_TITLE_FONT_SCALE,
  textOutline,
  typography,
  type TextVariant,
} from '@/presentation/theme';

const TONES = {
  primary: colors.text.primary,
  secondary: colors.text.secondary,
  muted: colors.text.muted,
  gold: colors.accent.goldLight,
  danger: colors.status.dangerLight,
  success: colors.status.successLight,
  onGold: colors.text.onGold,
  onParchment: colors.text.onParchment,
  onParchmentMuted: colors.text.onParchmentMuted,
} as const;

export type TextTone = keyof typeof TONES;

const TITLES: ReadonlySet<TextVariant> = new Set(['gameTitle', 'screenTitle', 'panelTitle']);

interface GameTextProps extends Pick<
  TextProps,
  'accessibilityLabel' | 'accessibilityRole' | 'numberOfLines' | 'adjustsFontSizeToFit'
> {
  children: ReactNode;
  variant?: TextVariant;
  tone?: TextTone;
  align?: TextStyle['textAlign'];
  /** Adds a dark edge, for text placed directly on artwork. */
  isOnArt?: boolean;
  /** Limits system text scaling where space is fixed. */
  isHud?: boolean;
  style?: StyleProp<TextStyle>;
}

export function GameText({
  children,
  variant = 'body',
  tone = 'secondary',
  align,
  isOnArt = false,
  isHud = false,
  style,
  ...textProps
}: GameTextProps) {
  let maxScale: number | undefined;
  if (isHud) maxScale = MAX_HUD_FONT_SCALE;
  else if (TITLES.has(variant)) maxScale = MAX_TITLE_FONT_SCALE;
  return (
    <Text
      {...textProps}
      maxFontSizeMultiplier={maxScale}
      style={[
        typography[variant],
        { color: TONES[tone], textAlign: align },
        isOnArt && styles.onArt,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({ onArt: textOutline });
