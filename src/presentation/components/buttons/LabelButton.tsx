import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { GameText, type TextTone } from '@/presentation/components/GameText';
import { Icon } from '@/presentation/components/icons/Icon';
import {
  borderWidth,
  colors,
  MIN_TOUCH_SIZE,
  radius,
  shadows,
  spacing,
  type IconName,
} from '@/presentation/theme';

import { PressableScale } from './PressableScale';

export interface LabelButtonProps {
  label: string;
  /** A second, smaller line. */
  detail?: string;
  /** Less room at the sides, for buttons in a tight place. */
  isNarrow?: boolean;
  icon?: IconName;
  /** For labels that make no sense when read aloud. */
  accessibilityLabel?: string;
  onPress: () => void;
  disabled?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export type ButtonLook = 'gold' | 'stone' | 'danger';

const LOOKS: Record<ButtonLook, { fill: ViewStyle; tone: TextTone }> = {
  gold: {
    fill: { backgroundColor: colors.accent.gold, borderColor: colors.border.ink },
    tone: 'onGold',
  },
  stone: {
    fill: { backgroundColor: colors.background.secondary, borderColor: colors.border.ink },
    tone: 'primary',
  },
  danger: {
    fill: { backgroundColor: colors.status.health, borderColor: colors.border.ink },
    tone: 'primary',
  },
};

/** The one labelled button. Use PrimaryButton or SecondaryButton in screens. */
export function LabelButton({
  label,
  detail,
  isNarrow = false,
  icon,
  accessibilityLabel,
  onPress,
  disabled = false,
  look,
  containerStyle,
}: LabelButtonProps & { look: ButtonLook }) {
  const { fill, tone } = LOOKS[look];
  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel ?? (detail ? `${label}. ${detail}` : label)}
      disabled={disabled}
      onPress={onPress}
      containerStyle={containerStyle}
      style={{
        ...styles.button,
        ...(isNarrow && styles.narrow),
        ...(disabled ? styles.disabled : fill),
      }}
    >
      {icon && <Icon name={icon} />}
      <View style={styles.text}>
        <GameText isHud variant="button" tone={disabled ? 'muted' : tone} align="center">
          {label}
        </GameText>
        {detail && (
          <GameText isHud variant="small" tone={disabled ? 'muted' : tone} align="center">
            {detail}
          </GameText>
        )}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_SIZE,
    minWidth: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.regular,
    boxShadow: shadows.raised,
  },
  narrow: { paddingHorizontal: spacing.xs },
  disabled: {
    backgroundColor: colors.background.deep,
    borderColor: colors.status.disabled,
    boxShadow: undefined,
  },
  text: { flexShrink: 1 },
});
