import { Image, StyleSheet, View } from 'react-native';

import { GameText } from '@/presentation/components/GameText';
import { PressableScale } from '@/presentation/components/buttons/PressableScale';
import { Icon } from '@/presentation/components/icons/Icon';
import { borderWidth, colors, getTowerArt, radius, shadows, spacing } from '@/presentation/theme';

interface TowerCardProps {
  towerId: string;
  name: string;
  description: string;
  cost: number;
  /** Zero when affordable. */
  missingGold: number;
  /** False when the selected pad does not accept this tower. */
  isAllowed: boolean;
  isSelected: boolean;
  size: 'compact' | 'regular' | 'large';
  onPress: () => void;
}

/** Stays tappable without enough gold, so that a tap can explain what is missing. */
export function TowerCard({
  towerId,
  name,
  description,
  cost,
  missingGold,
  isAllowed,
  isSelected,
  size,
  onPress,
}: TowerCardProps) {
  const isLarge = size === 'large';
  const isCompact = size === 'compact';
  const isAvailable = isAllowed && missingGold === 0;
  let status = `${cost} gold`;
  if (!isAllowed) status = 'Does not fit on this foundation';
  else if (missingGold > 0) status = `${cost} gold, ${missingGold} more needed`;

  return (
    <PressableScale
      accessibilityLabel={`${name} tower. ${status}. ${description}`}
      accessibilityState={{ selected: isSelected, disabled: !isAvailable }}
      disabled={!isAllowed}
      onPress={onPress}
      style={{
        ...styles.card,
        ...(isLarge && styles.large),
        ...(isCompact && styles.compact),
        ...(!isAvailable && styles.unavailable),
        ...(isSelected && styles.selected),
      }}
    >
      <Image
        accessible={false}
        source={getTowerArt(towerId, 1)}
        style={[
          styles.art,
          isLarge && styles.largeArt,
          isCompact && styles.compactArt,
          !isAvailable && styles.dimmed,
        ]}
      />
      <View style={[styles.text, isCompact && styles.compactText]}>
        <GameText isHud variant="small" tone={isAvailable ? 'primary' : 'muted'} numberOfLines={1}>
          {name}
        </GameText>
        <View style={[styles.cost, isCompact && styles.compactCost]}>
          {!(isCompact && isAllowed) && (
            <Icon name={isAllowed ? 'gold' : 'lock'} size={isLarge ? 18 : 14} />
          )}
          <GameText
            isHud
            variant={isLarge ? 'counter' : 'label'}
            tone={isAvailable ? 'gold' : 'danger'}
            numberOfLines={1}
          >
            {cost}
          </GameText>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 86,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingLeft: 2,
    borderRadius: radius.sm,
    borderWidth: borderWidth.regular,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.secondary,
    boxShadow: shadows.raised,
    overflow: 'hidden',
  },
  large: { width: 118, height: 74, paddingLeft: spacing.xs },
  /** The name takes the top, with the art and the cost side by side below it. */
  compact: { width: 60, height: 50, paddingLeft: 0 },
  compactArt: { position: 'absolute', left: 1, bottom: 0, width: 28, height: 32 },
  compactText: { height: '100%', alignItems: 'center', justifyContent: 'space-between' },
  compactCost: { alignSelf: 'flex-end', paddingRight: 4 },
  unavailable: {
    borderColor: colors.status.disabled,
    backgroundColor: colors.background.deep,
    boxShadow: undefined,
  },
  selected: {
    borderColor: colors.accent.goldLight,
    backgroundColor: colors.status.magic,
  },
  art: { width: 36, height: 46, resizeMode: 'contain' },
  largeArt: { width: 50, height: 62 },
  dimmed: { opacity: 0.45 },
  text: { flex: 1 },
  cost: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
