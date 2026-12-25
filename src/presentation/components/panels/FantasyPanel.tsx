import type { ReactNode } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { borderWidth, colors, radius, shadows, spacing, woodTexture } from '@/presentation/theme';

interface FantasyPanelProps {
  children: ReactNode;
  /** `parchment` is for things to read, `forest` for controls. */
  tone?: 'forest' | 'parchment';
  /** A thin frame, for the battle controls. */
  isCompact?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

/** A wooden frame with a gold inlay around the content. */
export function FantasyPanel({
  children,
  tone = 'forest',
  isCompact = false,
  style,
  contentStyle,
}: FantasyPanelProps) {
  return (
    <View style={[styles.frame, isCompact && styles.compactFrame, style]}>
      <View style={styles.texture}>
        <Image accessible={false} source={woodTexture} resizeMode="repeat" style={styles.wood} />
      </View>
      <View
        style={[
          styles.content,
          isCompact && styles.compactContent,
          tone === 'parchment' && styles.parchment,
          contentStyle,
        ]}
      >
        {children}
      </View>
      {!isCompact && (
        <>
          <View style={[styles.stud, styles.topLeft]} />
          <View style={[styles.stud, styles.topRight]} />
          <View style={[styles.stud, styles.bottomLeft]} />
          <View style={[styles.stud, styles.bottomRight]} />
        </>
      )}
    </View>
  );
}

const STUD_OFFSET = 3;

const styles = StyleSheet.create({
  frame: {
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: borderWidth.regular,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.wood,
    boxShadow: shadows.panel,
  },
  compactFrame: { padding: spacing.xs, borderRadius: radius.md, boxShadow: undefined },
  texture: { ...StyleSheet.absoluteFill, borderRadius: radius.md, overflow: 'hidden' },
  wood: { width: '100%', height: '100%' },
  content: {
    flexShrink: 1,
    padding: spacing.lg,
    borderRadius: radius.sm,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.gold,
    backgroundColor: colors.background.primary,
  },
  compactContent: { padding: spacing.xs },
  parchment: { backgroundColor: colors.background.parchment, borderColor: colors.border.ink },
  stud: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: colors.border.ink,
    backgroundColor: colors.accent.goldLight,
  },
  topLeft: { top: STUD_OFFSET, left: STUD_OFFSET },
  topRight: { top: STUD_OFFSET, right: STUD_OFFSET },
  bottomLeft: { bottom: STUD_OFFSET, left: STUD_OFFSET },
  bottomRight: { bottom: STUD_OFFSET, right: STUD_OFFSET },
});
