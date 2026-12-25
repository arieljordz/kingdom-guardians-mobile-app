import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { colors, spacing } from '@/presentation/theme/theme';

const FADE_MS = 150;

export function Panel({ children }: { children: ReactNode }) {
  return (
    <Animated.View entering={FadeIn.duration(FADE_MS)} style={styles.panel}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flexShrink: 1,
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
});
