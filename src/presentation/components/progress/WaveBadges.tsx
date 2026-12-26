import { StyleSheet, View } from 'react-native';

import { GameText } from '@/presentation/components/GameText';
import { Icon } from '@/presentation/components/icons/Icon';
import { borderWidth, colors, radius, spacing } from '@/presentation/theme';

interface WaveBadgesProps {
  /** The waves that earn a badge, in ascending order. */
  waves: readonly number[];
  /** The most waves completed. */
  best: number;
}

export function describeBadges(waves: readonly number[], best: number): string {
  const earned = waves.filter((wave) => wave <= best);
  if (earned.length === 0) return `No badges yet, the first is at wave ${waves[0]}`;
  return `Badges for waves ${earned.join(', ')}`;
}

/** One badge per milestone. Earned ones have a crown, so they do not differ by color alone. */
export function WaveBadges({ waves, best }: WaveBadgesProps) {
  return (
    <View accessible accessibilityLabel={describeBadges(waves, best)} style={styles.root}>
      {waves.map((wave) => {
        const isEarned = wave <= best;
        return (
          <View key={wave} style={[styles.badge, isEarned && styles.earned]}>
            {isEarned && <Icon name="crown" size={12} />}
            <GameText isHud variant="small" tone={isEarned ? 'onGold' : 'muted'}>
              {wave}
            </GameText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xs },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: radius.round,
    borderWidth: borderWidth.thin,
    borderColor: colors.status.disabled,
    backgroundColor: colors.background.deep,
  },
  earned: { borderColor: colors.background.parchmentLight, backgroundColor: colors.accent.gold },
});
