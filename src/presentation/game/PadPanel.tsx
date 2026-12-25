import { StyleSheet, Text } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { colors, spacing } from '@/presentation/theme/theme';

const FADE_MS = 150;

export function PadPanel({ padNumber }: { padNumber: number }) {
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      entering={FadeIn.duration(FADE_MS)}
      exiting={FadeOut.duration(FADE_MS)}
      pointerEvents="none"
      style={styles.panel}
    >
      <Text style={styles.title}>Build pad {padNumber}</Text>
      <Text style={styles.detail}>Empty</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    left: spacing.md,
    bottom: spacing.md,
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  detail: { color: colors.textMuted, fontSize: 14 },
});
