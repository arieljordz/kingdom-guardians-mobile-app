import { StyleSheet, View } from 'react-native';

import { updateSettings } from '@/application/settings';
import { stepVolume } from '@/domain/settings';
import {
  borderWidth,
  colors,
  MIN_TOUCH_SIZE,
  radius,
  shadows,
  spacing,
  type IconName,
} from '@/presentation/theme';
import { useSettingsStore } from '@/store/settingsStore';

import { IconButton } from './buttons/IconButton';
import { PressableScale } from './buttons/PressableScale';
import { GameText } from './GameText';
import { Icon } from './icons/Icon';
import { ProgressBar } from './progress/ProgressBar';

/** Used on the Settings screen and inside the pause menu. Every change is saved at once. */
export function SettingsForm() {
  const { settings, hasSaveError } = useSettingsStore();
  return (
    <View style={styles.form}>
      <ToggleRow
        icon="music"
        label="Music"
        value={settings.isMusicEnabled}
        onChange={(isMusicEnabled) => void updateSettings({ isMusicEnabled })}
      />
      <VolumeRow
        label="Music volume"
        volume={settings.musicVolume}
        disabled={!settings.isMusicEnabled}
        onChange={(musicVolume) => void updateSettings({ musicVolume })}
      />
      <ToggleRow
        icon="sound"
        label="Sound effects"
        value={settings.isSfxEnabled}
        onChange={(isSfxEnabled) => void updateSettings({ isSfxEnabled })}
      />
      <VolumeRow
        label="Sound volume"
        volume={settings.sfxVolume}
        disabled={!settings.isSfxEnabled}
        onChange={(sfxVolume) => void updateSettings({ sfxVolume })}
      />
      <ToggleRow
        icon="vibration"
        label="Vibration"
        value={settings.isHapticsEnabled}
        onChange={(isHapticsEnabled) => void updateSettings({ isHapticsEnabled })}
      />
      <ToggleRow
        icon="effects"
        label="Reduced effects"
        value={settings.hasReducedEffects}
        onChange={(hasReducedEffects) => void updateSettings({ hasReducedEffects })}
      />
      {hasSaveError && (
        <GameText tone="danger">
          Your last change could not be saved. It will be lost when you close the game.
        </GameText>
      )}
    </View>
  );
}

interface ToggleRowProps {
  icon: IconName;
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ icon, label, value, onChange }: ToggleRowProps) {
  return (
    <View style={styles.row}>
      <Icon name={icon} />
      <GameText variant="cardTitle" tone="primary" style={styles.label}>
        {label}
      </GameText>
      <PressableScale
        accessibilityRole="switch"
        accessibilityLabel={label}
        accessibilityState={{ checked: value }}
        hitSlop={spacing.sm}
        onPress={() => onChange(!value)}
        style={{ ...styles.track, ...(value ? styles.trackOn : styles.trackOff) }}
      >
        <GameText isHud variant="label" tone={value ? 'onGold' : 'muted'} style={styles.state}>
          {value ? 'On' : 'Off'}
        </GameText>
        <View style={styles.knob} />
      </PressableScale>
    </View>
  );
}

interface VolumeRowProps {
  label: string;
  volume: number;
  disabled: boolean;
  onChange: (volume: number) => void;
}

function VolumeRow({ label, volume, disabled, onChange }: VolumeRowProps) {
  const percent = Math.round(volume * 100);
  return (
    <View style={[styles.row, styles.volume]}>
      <IconButton
        accessibilityLabel={`Lower ${label.toLowerCase()}`}
        disabled={disabled || volume <= 0}
        size={40}
        onPress={() => onChange(stepVolume(volume, -1))}
      >
        <GameText variant="panelTitle" tone="primary">
          −
        </GameText>
      </IconButton>
      <View style={[styles.label, disabled && styles.disabled]}>
        <ProgressBar value={volume} height={14} />
      </View>
      <GameText
        isHud
        variant="counter"
        tone={disabled ? 'muted' : 'primary'}
        align="right"
        accessibilityLabel={`${label} ${percent}%`}
        style={styles.percent}
      >
        {percent}%
      </GameText>
      <IconButton
        accessibilityLabel={`Raise ${label.toLowerCase()}`}
        disabled={disabled || volume >= 1}
        size={40}
        onPress={() => onChange(stepVolume(volume, 1))}
      >
        <GameText variant="panelTitle" tone="primary">
          +
        </GameText>
      </IconButton>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.sm },
  row: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  volume: { paddingLeft: spacing.xxl },
  label: { flex: 1 },
  percent: { width: 52 },
  disabled: { opacity: 0.4 },
  track: {
    width: 76,
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
    borderRadius: radius.round,
    borderWidth: borderWidth.regular,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.deep,
    boxShadow: shadows.sunken,
  },
  /** The knob changes sides as well, so the state never depends on color. */
  trackOn: { backgroundColor: colors.accent.gold },
  trackOff: { flexDirection: 'row-reverse' },
  state: { flex: 1, textAlign: 'center' },
  knob: {
    width: 26,
    height: 26,
    borderRadius: radius.round,
    borderWidth: borderWidth.regular,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.parchmentLight,
  },
});
