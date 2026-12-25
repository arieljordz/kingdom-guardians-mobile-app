import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, MIN_TOUCH_SIZE, spacing } from '@/presentation/theme/theme';

interface GameButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

export function GameButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
}: GameButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.primary : styles.secondary,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, isPrimary && styles.primaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_SIZE,
    minWidth: MIN_TOUCH_SIZE,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.accent, borderColor: colors.accent },
  secondary: { backgroundColor: colors.surface, borderColor: colors.border },
  disabled: { borderStyle: 'dashed', borderColor: colors.border, opacity: 0.65 },
  pressed: { opacity: 0.7 },
  label: { color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  primaryLabel: { color: colors.accentText },
});
