import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/presentation/theme';

interface ProgressBarProps {
  /** From 0 to 1. */
  value: number;
  tone?: 'gold' | 'health';
  height?: number;
}

/** Decorative: always place it next to the same value as text. */
export function ProgressBar({ value, tone = 'gold', height = 8 }: ProgressBarProps) {
  const width = `${Math.min(Math.max(value, 0), 1) * 100}%` as const;
  return (
    <View style={[styles.track, { height }]}>
      <View style={[styles.fill, tone === 'health' && styles.health, { width }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    alignSelf: 'stretch',
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.deep,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: colors.accent.goldLight },
  health: { backgroundColor: colors.status.healthBright },
});
