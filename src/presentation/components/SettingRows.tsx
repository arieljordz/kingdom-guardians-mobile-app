import { StyleSheet, Switch, Text, View } from 'react-native';

import { stepVolume } from '@/domain/settings';
import { colors, MIN_TOUCH_SIZE, spacing } from '@/presentation/theme/theme';

import { GameButton } from './GameButton';

interface ToggleRowProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function ToggleRow({ label, value, onChange }: ToggleRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value ? 'On' : 'Off'}</Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        thumbColor={colors.text}
        trackColor={{ false: colors.border, true: colors.accent }}
      />
    </View>
  );
}

interface VolumeRowProps {
  label: string;
  volume: number;
  disabled: boolean;
  onChange: (volume: number) => void;
}

export function VolumeRow({ label, volume, disabled, onChange }: VolumeRowProps) {
  const percent = Math.round(volume * 100);
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <GameButton
        label="−"
        accessibilityLabel={`Lower ${label.toLowerCase()}`}
        variant="secondary"
        disabled={disabled || volume <= 0}
        onPress={() => onChange(stepVolume(volume, -1))}
      />
      <Text accessibilityLabel={`${label} ${percent}%`} style={[styles.value, styles.percent]}>
        {percent}%
      </Text>
      <GameButton
        label="+"
        accessibilityLabel={`Raise ${label.toLowerCase()}`}
        variant="secondary"
        disabled={disabled || volume >= 1}
        onPress={() => onChange(stepVolume(volume, 1))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  label: { flex: 1, color: colors.text, fontSize: 17 },
  value: { color: colors.textMuted, fontSize: 16 },
  percent: { minWidth: 52, textAlign: 'center' },
});
