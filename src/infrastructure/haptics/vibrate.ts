import {
  impactAsync,
  ImpactFeedbackStyle,
  notificationAsync,
  NotificationFeedbackType,
} from 'expo-haptics';

import type { HapticId } from '@/application/eventFeedback';

const EFFECTS: Record<HapticId, () => Promise<void>> = {
  light: () => impactAsync(ImpactFeedbackStyle.Light),
  warning: () => notificationAsync(NotificationFeedbackType.Warning),
  success: () => notificationAsync(NotificationFeedbackType.Success),
};

/** Does nothing useful on devices without vibration; failures never interrupt the game. */
export function vibrate(haptic: HapticId): void {
  EFFECTS[haptic]().catch((error: unknown) => console.warn('Vibration problem', error));
}
