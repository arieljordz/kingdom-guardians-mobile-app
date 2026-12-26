import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { GameText } from '@/presentation/components/GameText';
import { PressableScale } from '@/presentation/components/buttons/PressableScale';
import { Icon } from '@/presentation/components/icons/Icon';
import { borderWidth, colors, radius, shadows, spacing } from '@/presentation/theme';

export const MARKER_SIZE = 60;
export const MARKER_WIDTH = 142;

interface MarkerFrameProps {
  accessibilityLabel: string;
  name: string;
  status: string;
  look: 'plain' | 'completed' | 'next' | 'locked';
  /** Shown in the medal unless the place is locked. */
  medal: ReactNode;
  /** Shown between the name and the status. */
  children?: ReactNode;
  onPress: () => void;
}

/** A medal with a name plate, for a place on a world's map. */
export function MarkerFrame({
  accessibilityLabel,
  name,
  status,
  look,
  medal,
  children,
  onPress,
}: MarkerFrameProps) {
  const isLocked = look === 'locked';
  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      disabled={isLocked}
      onPress={onPress}
      style={styles.root}
    >
      <View style={[styles.medal, look !== 'plain' && styles[look]]}>
        {isLocked ? <Icon name="lock" size={28} /> : medal}
      </View>
      <View style={styles.plate}>
        <GameText isHud variant="label" tone={isLocked ? 'muted' : 'primary'} align="center">
          {name}
        </GameText>
        {children}
        <GameText isHud variant="small" tone={isLocked ? 'muted' : 'gold'} align="center">
          {status}
        </GameText>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  root: { width: MARKER_WIDTH, alignItems: 'center' },
  medal: {
    zIndex: 1,
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.round,
    borderWidth: borderWidth.thick,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.secondary,
    boxShadow: shadows.raised,
  },
  completed: { backgroundColor: colors.status.magic, borderColor: colors.accent.goldLight },
  next: { backgroundColor: colors.accent.gold, borderColor: colors.background.parchmentLight },
  locked: { backgroundColor: colors.background.deep, borderColor: colors.status.disabled },
  plate: {
    alignItems: 'center',
    marginTop: -spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.banner,
  },
});
