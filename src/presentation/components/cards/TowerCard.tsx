import { Image, StyleSheet, View } from 'react-native';

import { GameText } from '@/presentation/components/GameText';
import { PressableScale } from '@/presentation/components/buttons/PressableScale';
import { Icon } from '@/presentation/components/icons/Icon';
import { borderWidth, colors, getTowerArt, radius, shadows } from '@/presentation/theme';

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
  size: keyof typeof SIZES;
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
        ...SIZES[size],
        ...(!isAvailable && styles.unavailable),
        ...(isSelected && styles.selected),
      }}
    >
      <View style={styles.window}>
        <Image
          accessible={false}
          source={getTowerArt(towerId, 1)}
          style={[styles.art, !isAvailable && styles.dimmed]}
        />
      </View>
      <GameText
        isHud
        variant={isLarge ? 'label' : 'small'}
        tone={isAvailable ? 'primary' : 'muted'}
        align="center"
        numberOfLines={1}
      >
        {name}
      </GameText>
      <View style={styles.cost}>
        <Icon name={isAllowed ? 'gold' : 'lock'} size={isLarge ? 20 : 15} />
        <GameText
          isHud
          variant={isLarge ? 'counter' : 'label'}
          tone={isAvailable ? 'primary' : 'danger'}
          numberOfLines={1}
        >
          {cost}
        </GameText>
      </View>
    </PressableScale>
  );
}

const SIZES = {
  compact: { width: 62, height: 72 },
  regular: { width: 80, height: 74 },
  large: { width: 108, height: 98 },
} as const;

const styles = StyleSheet.create({
  card: {
    padding: 2,
    borderRadius: radius.md,
    borderWidth: borderWidth.regular,
    borderColor: colors.border.gold,
    backgroundColor: colors.background.primary,
    boxShadow: shadows.raised,
  },
  unavailable: { borderColor: colors.border.subtle, boxShadow: undefined },
  selected: {
    borderColor: colors.accent.goldLight,
    boxShadow: shadows.glow,
  },
  window: {
    flex: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.background.secondary,
    overflow: 'hidden',
  },
  /** The pictures have empty space above the smaller towers, so they are shown enlarged. */
  art: {
    position: 'absolute',
    bottom: '-8%',
    alignSelf: 'center',
    height: '150%',
    aspectRatio: 220 / 280,
    resizeMode: 'contain',
  },
  dimmed: { opacity: 0.45 },
  cost: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3 },
});
