import { StyleSheet, View } from 'react-native';

import { GameText } from '@/presentation/components/GameText';
import { Icon } from '@/presentation/components/icons/Icon';
import { TooltipPanel } from '@/presentation/components/panels/TooltipPanel';
import { spacing } from '@/presentation/theme';

interface TipBannerProps {
  tip: string;
  isUrgent: boolean;
  /** Fewer lines where a build pad could be below. */
  maxLines: number;
}

/** Advice that stays until it no longer applies. Only for space that no build pad can use. */
export function TipBanner({ tip, isUrgent, maxLines }: TipBannerProps) {
  return (
    <View
      accessibilityLiveRegion={isUrgent ? 'assertive' : 'polite'}
      pointerEvents="none"
      style={styles.root}
    >
      <TooltipPanel isUrgent={isUrgent} style={styles.plate}>
        {isUrgent && <Icon name="warning" size={16} />}
        <GameText isHud variant="small" tone="primary" numberOfLines={maxLines} style={styles.text}>
          {tip}
        </GameText>
      </TooltipPanel>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexShrink: 1 },
  plate: { gap: spacing.xs, paddingVertical: 2, paddingHorizontal: spacing.sm },
  text: { flexShrink: 1, lineHeight: 13 },
});
