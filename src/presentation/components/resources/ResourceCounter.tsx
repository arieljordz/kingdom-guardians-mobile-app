import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { GameText, type TextTone } from '@/presentation/components/GameText';
import { Icon } from '@/presentation/components/icons/Icon';
import {
  borderWidth,
  colors,
  duration,
  radius,
  shadows,
  spacing,
  type IconName,
} from '@/presentation/theme';

interface ResourceCounterProps {
  icon: IconName;
  /** Read aloud before the value. */
  label: string;
  value: string | number;
  tone?: TextTone;
  isUrgent?: boolean;
}

/** A dark capsule with an icon on its edge. The number swells briefly when it changes. */
export function ResourceCounter({
  icon,
  label,
  value,
  tone = 'primary',
  isUrgent = false,
}: ResourceCounterProps) {
  const scale = useSharedValue(1);
  const previous = useRef(value);

  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    scale.set(
      withSequence(
        withTiming(1.18, { duration: duration.press }),
        withTiming(1, { duration: duration.fast }),
      ),
    );
  }, [scale, value]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <View
      accessible
      accessibilityLabel={`${label} ${value}`}
      style={[styles.capsule, isUrgent && styles.urgent]}
    >
      <View style={styles.icon}>
        <Icon name={icon} size={ICON_SIZE} />
      </View>
      <Animated.View style={animatedStyle}>
        <GameText isHud variant="counter" tone={tone} numberOfLines={1}>
          {value}
        </GameText>
      </Animated.View>
    </View>
  );
}

const ICON_SIZE = 30;

const styles = StyleSheet.create({
  capsule: {
    height: 30,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.xs,
    paddingLeft: ICON_SIZE,
    paddingRight: spacing.md,
    borderRadius: radius.round,
    borderWidth: borderWidth.regular,
    borderColor: colors.border.gold,
    backgroundColor: colors.background.banner,
    boxShadow: shadows.sunken,
  },
  urgent: { borderColor: colors.status.dangerLight, backgroundColor: colors.status.health },
  icon: { position: 'absolute', left: -spacing.xs - 2, top: -2 },
});
