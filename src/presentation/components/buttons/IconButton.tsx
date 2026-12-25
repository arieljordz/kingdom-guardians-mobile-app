import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { Icon } from '@/presentation/components/icons/Icon';
import {
  borderWidth,
  colors,
  MIN_TOUCH_SIZE,
  radius,
  shadows,
  type IconName,
} from '@/presentation/theme';

import { PressableScale } from './PressableScale';

interface IconButtonProps {
  accessibilityLabel: string;
  icon?: IconName;
  /** Shown instead of an icon. */
  children?: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  isSelected?: boolean;
  size?: number;
}

export function IconButton({
  accessibilityLabel,
  icon,
  children,
  onPress,
  disabled = false,
  isSelected = false,
  size = MIN_TOUCH_SIZE,
}: IconButtonProps) {
  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isSelected }}
      disabled={disabled}
      hitSlop={Math.max((MIN_TOUCH_SIZE - size) / 2, 0)}
      onPress={onPress}
      style={{
        ...styles.button,
        width: size,
        height: size,
        ...(isSelected && styles.selected),
        ...(disabled && styles.disabled),
      }}
    >
      {icon ? <Icon name={icon} size={size * 0.5} /> : children}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: borderWidth.regular,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.secondary,
    boxShadow: shadows.raised,
  },
  selected: { borderColor: colors.accent.goldLight, borderWidth: borderWidth.thick },
  disabled: { opacity: 0.45 },
});
