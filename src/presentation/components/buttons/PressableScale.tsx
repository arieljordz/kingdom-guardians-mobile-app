import type { ReactNode } from 'react';
import {
  Pressable,
  type AccessibilityState,
  type Insets,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { duration, PRESSED_SCALE } from '@/presentation/theme';

interface PressableScaleProps {
  children: ReactNode;
  accessibilityLabel: string;
  accessibilityHint?: string;
  accessibilityState?: AccessibilityState;
  accessibilityRole?: 'button' | 'radio' | 'switch';
  disabled?: boolean;
  hitSlop?: number | Insets;
  onPress: () => void;
  /** Placement in the parent. */
  containerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

/** The shared press feedback: every control sinks slightly while it is held. */
export function PressableScale({
  children,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  accessibilityRole = 'button',
  disabled = false,
  hitSlop,
  onPress,
  containerStyle,
  style,
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const scaleTo = (value: number) => scale.set(withTiming(value, { duration: duration.press }));

  return (
    <Animated.View style={[containerStyle, animatedStyle]}>
      <Pressable
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled, ...accessibilityState }}
        disabled={disabled}
        hitSlop={hitSlop}
        onPress={onPress}
        onPressIn={() => scaleTo(PRESSED_SCALE)}
        onPressOut={() => scaleTo(1)}
        style={style}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
