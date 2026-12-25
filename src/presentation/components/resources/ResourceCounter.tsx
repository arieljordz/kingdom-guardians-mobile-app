import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { GameText, type TextTone } from '@/presentation/components/GameText';
import { Icon } from '@/presentation/components/icons/Icon';
import { duration, spacing, type IconName } from '@/presentation/theme';

interface ResourceCounterProps {
  icon: IconName;
  /** Read aloud before the value. */
  label: string;
  value: string | number;
  tone?: TextTone;
}

/** An icon and a number that swells briefly when it changes. */
export function ResourceCounter({ icon, label, value, tone = 'primary' }: ResourceCounterProps) {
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
    <Animated.View
      accessible
      accessibilityLabel={`${label} ${value}`}
      style={[styles.root, animatedStyle]}
    >
      <Icon name={icon} size={20} />
      <GameText isHud variant="counter" tone={tone} numberOfLines={1}>
        {value}
      </GameText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
