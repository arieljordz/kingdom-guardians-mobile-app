import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, duration, radius } from '@/presentation/theme';
import { useSettingsStore } from '@/store/settingsStore';

/** Positions are shares of the screen; delays are shares of one drift. */
const MOTES = [
  { left: 0.46, top: 0.72, size: 5, delay: 0 },
  { left: 0.58, top: 0.82, size: 7, delay: 0.35 },
  { left: 0.7, top: 0.7, size: 4, delay: 0.6 },
  { left: 0.82, top: 0.8, size: 6, delay: 0.15 },
  { left: 0.93, top: 0.66, size: 5, delay: 0.5 },
  { left: 0.4, top: 0.88, size: 6, delay: 0.75 },
] as const;

const RISE = 90;
const SWAY = 24;

/** Slow lights over the forest. Hidden with reduced effects or reduced motion. */
export function Fireflies() {
  const hasReducedEffects = useSettingsStore((state) => state.settings.hasReducedEffects);
  const hasReducedMotion = useReducedMotion();
  if (hasReducedEffects || hasReducedMotion) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {MOTES.map((mote) => (
        <Firefly key={mote.left} {...mote} />
      ))}
    </View>
  );
}

function Firefly({ left, top, size, delay }: (typeof MOTES)[number]) {
  const progress = useSharedValue(0);

  useEffect(() => {
    const drift = withTiming(1, { duration: duration.moteDrift, easing: Easing.linear });
    progress.set(withDelay(delay * duration.moteDrift, withRepeat(drift, -1)));
  }, [progress, delay]);

  const style = useAnimatedStyle(() => ({
    opacity: Math.sin(progress.value * Math.PI) * 0.9,
    transform: [
      { translateY: -RISE * progress.value },
      { translateX: Math.sin(progress.value * Math.PI * 2) * SWAY },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.mote,
        { left: `${left * 100}%`, top: `${top * 100}%`, width: size, height: size },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  mote: {
    position: 'absolute',
    borderRadius: radius.round,
    backgroundColor: colors.effects.mote,
    boxShadow: `0px 0px 8px 2px ${colors.effects.mote}`,
  },
});
