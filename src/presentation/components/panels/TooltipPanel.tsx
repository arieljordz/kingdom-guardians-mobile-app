import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { borderWidth, colors, radius, spacing } from '@/presentation/theme';

interface TooltipPanelProps {
  children: ReactNode;
  /** Adds a strong red edge. */
  isUrgent?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** A small dark plate for hints that float over the battlefield. */
export function TooltipPanel({ children, isUrgent = false, style }: TooltipPanelProps) {
  return <View style={[styles.plate, isUrgent && styles.urgent, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  plate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.gold,
    backgroundColor: colors.background.banner,
  },
  urgent: { borderWidth: borderWidth.thick, borderColor: colors.status.danger },
});
