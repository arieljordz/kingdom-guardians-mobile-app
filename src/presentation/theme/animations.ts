import { Easing, FadeIn, FadeOut, SlideInLeft, SlideInRight } from 'react-native-reanimated';

/** Milliseconds. Short enough that the player never waits for the interface. */
export const duration = {
  press: 80,
  fast: 140,
  normal: 220,
  slow: 420,
  notice: 1900,
  starStep: 260,
  moteDrift: 9000,
} as const;

export const PRESSED_SCALE = 0.95;
export const easeOut = Easing.out(Easing.cubic);

/** Reanimated skips these when the system asks for reduced motion. */
export const enter = {
  fade: FadeIn.duration(duration.fast),
  slowFade: FadeIn.duration(duration.slow),
  fromLeft: SlideInLeft.duration(duration.normal).easing(easeOut),
  fromRight: SlideInRight.duration(duration.normal).easing(easeOut),
} as const;

export const exit = {
  fade: FadeOut.duration(duration.fast),
  slowFade: FadeOut.duration(duration.slow),
} as const;
