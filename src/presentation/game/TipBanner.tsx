import { StyleSheet, Text, View } from 'react-native';

import { GameButton } from '@/presentation/components/GameButton';
import { colors, MAX_HUD_FONT_SCALE, spacing } from '@/presentation/theme/theme';

interface TipBannerProps {
  tip: string | null;
  preview: string | null;
  isUrgent: boolean;
  /** At the bottom when a tower panel is using the top. */
  placement: 'top' | 'bottom';
  onHideTips: (() => void) | null;
}

export function TipBanner({ tip, preview, isUrgent, placement, onHideTips }: TipBannerProps) {
  if (!tip && !preview) return null;
  return (
    <View pointerEvents="box-none" style={[styles.root, styles[placement]]}>
      <View
        accessibilityLiveRegion={isUrgent ? 'assertive' : 'polite'}
        pointerEvents="box-none"
        style={[styles.banner, isUrgent && styles.urgent]}
      >
        <View pointerEvents="none" style={styles.text}>
          {tip && (
            <Text maxFontSizeMultiplier={MAX_HUD_FONT_SCALE} style={styles.tip}>
              {tip}
            </Text>
          )}
          {preview && (
            <Text maxFontSizeMultiplier={MAX_HUD_FONT_SCALE} style={styles.preview}>
              {preview}
            </Text>
          )}
        </View>
        {onHideTips && <GameButton label="Hide tips" variant="secondary" onPress={onHideTips} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: spacing.sm, right: spacing.sm, alignItems: 'center' },
  top: { top: spacing.sm },
  bottom: { bottom: spacing.sm },
  banner: {
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm / 2,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bannerFill,
  },
  urgent: { borderColor: colors.danger, borderWidth: 4 },
  text: { flexShrink: 1 },
  tip: { color: colors.text, fontSize: 15, fontWeight: '700' },
  preview: { color: colors.textMuted, fontSize: 14 },
});
