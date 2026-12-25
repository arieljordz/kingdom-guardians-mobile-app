import { StyleSheet, View } from 'react-native';

import { GameText } from '@/presentation/components/GameText';
import { Icon } from '@/presentation/components/icons/Icon';
import {
  borderWidth,
  colors,
  getAbilityIcon,
  radius,
  shadows,
  spacing,
} from '@/presentation/theme';

import { PressableScale } from './PressableScale';

/** Slightly wider than tall, so that names stay on one line. */
const ASPECT = 1.08;

interface AbilityButtonProps {
  abilityId: string;
  name: string;
  description: string;
  /** Zero when ready. */
  cooldownSeconds: number;
  totalCooldownSeconds: number;
  /** For reasons other than the cooldown, such as a defeated hero. */
  isBlocked: boolean;
  size: number;
  onPress: () => void;
}

export function AbilityButton({
  abilityId,
  name,
  description,
  cooldownSeconds,
  totalCooldownSeconds,
  isBlocked,
  size,
  onPress,
}: AbilityButtonProps) {
  const isCooling = cooldownSeconds > 0;
  const isReady = !isCooling && !isBlocked;
  let status = 'Ready';
  if (isCooling) status = `Ready in ${cooldownSeconds} seconds`;
  else if (isBlocked) status = 'Not available';
  const coverHeight = `${Math.min(cooldownSeconds / totalCooldownSeconds, 1) * 100}%` as const;

  return (
    <PressableScale
      accessibilityLabel={`${name}. ${status}. ${description}`}
      disabled={!isReady}
      onPress={onPress}
      style={{
        ...styles.button,
        width: Math.round(size * ASPECT),
        height: size,
        ...(isReady && styles.ready),
      }}
    >
      <View style={!isReady && styles.dimmed}>
        <Icon name={getAbilityIcon(abilityId)} size={size * 0.56} />
      </View>
      {isCooling && <View style={[styles.cover, { height: coverHeight }]} />}
      <View style={styles.name}>
        <GameText
          isHud
          variant="small"
          tone={isReady ? 'primary' : 'muted'}
          align="center"
          style={styles.label}
        >
          {name}
        </GameText>
      </View>
      {isCooling && (
        <View style={styles.timer}>
          <GameText isHud isOnArt variant="counter" tone="primary">
            {cooldownSeconds}
          </GameText>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    paddingTop: 2,
    borderRadius: radius.md,
    borderWidth: borderWidth.regular,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.deep,
    overflow: 'hidden',
  },
  ready: {
    borderColor: colors.accent.goldLight,
    backgroundColor: colors.status.magic,
    boxShadow: shadows.raised,
  },
  dimmed: { opacity: 0.55 },
  cover: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.effects.cooldown,
  },
  name: { position: 'absolute', left: 0, right: 0, bottom: spacing.xs / 2, alignItems: 'center' },
  label: { fontSize: 10, lineHeight: 12 },
  timer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
