import { Image, StyleSheet, View } from 'react-native';

import { GameText } from '@/presentation/components/GameText';
import { Icon } from '@/presentation/components/icons/Icon';
import { colors, getAbilityIcon, octagons, radius } from '@/presentation/theme';

import { PressableScale } from './PressableScale';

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

/** An eight-sided stone button. Its rim turns gold when the ability is ready. */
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
      style={{ ...styles.button, width: size, height: size }}
    >
      <Image
        accessible={false}
        source={isReady ? octagons.ready : octagons.idle}
        style={styles.frame}
      />
      <View style={!isReady && styles.dimmed}>
        <Icon name={getAbilityIcon(abilityId)} size={size * 0.52} />
      </View>
      {isCooling && (
        <View style={styles.window}>
          <View style={[styles.cover, { height: coverHeight }]} />
        </View>
      )}
      <GameText
        isHud
        isOnArt
        variant="small"
        tone={isReady ? 'primary' : 'muted'}
        align="center"
        numberOfLines={1}
        style={styles.name}
      >
        {name}
      </GameText>
      {isCooling && (
        <View style={styles.timer}>
          <GameText isHud isOnArt variant="panelTitle" tone="primary">
            {cooldownSeconds}
          </GameText>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center' },
  frame: { position: 'absolute', width: '100%', height: '100%', resizeMode: 'stretch' },
  dimmed: { opacity: 0.55 },
  /** Keeps the cooldown inside the sloped corners. */
  window: {
    position: 'absolute',
    top: '12%',
    bottom: '12%',
    left: '12%',
    right: '12%',
    justifyContent: 'flex-end',
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  cover: { backgroundColor: colors.effects.cooldown },
  name: { fontSize: 11, lineHeight: 13 },
  timer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
