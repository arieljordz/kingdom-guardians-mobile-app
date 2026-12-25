import { useState } from 'react';

import { resetProgress } from '@/application/progress';
import { updateSettings } from '@/application/settings';
import { BodyText } from '@/presentation/components/BodyText';
import { ConfirmButton } from '@/presentation/components/ConfirmButton';
import { Screen } from '@/presentation/components/Screen';
import { ToggleRow, VolumeRow } from '@/presentation/components/SettingRows';
import { useSettingsStore } from '@/store/settingsStore';

type ResetStatus = 'idle' | 'working' | 'done' | 'failed';

const RESET_MESSAGES: Record<ResetStatus, string | null> = {
  idle: null,
  working: 'Deleting your progress…',
  done: 'Your progress was deleted. Only the first level is unlocked now.',
  failed: 'Your progress could not be deleted. Nothing was changed.',
};

export default function SettingsRoute() {
  const [status, setStatus] = useState<ResetStatus>('idle');
  const { settings, hasSaveError } = useSettingsStore();
  const message = RESET_MESSAGES[status];

  const reset = () => {
    setStatus('working');
    resetProgress().then(
      () => setStatus('done'),
      (error: unknown) => {
        console.error('Could not reset progress', error);
        setStatus('failed');
      },
    );
  };

  return (
    <Screen title="Settings">
      <ToggleRow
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
        label="Vibration"
        value={settings.isHapticsEnabled}
        onChange={(isHapticsEnabled) => void updateSettings({ isHapticsEnabled })}
      />
      <ToggleRow
        label="Reduced effects"
        value={settings.hasReducedEffects}
        onChange={(hasReducedEffects) => void updateSettings({ hasReducedEffects })}
      />
      {hasSaveError && (
        <BodyText>
          Your last change could not be saved. It will be lost when you close the game.
        </BodyText>
      )}
      {status !== 'working' && (
        <ConfirmButton
          label="Delete all progress"
          warning="This permanently deletes your stars, scores and unlocked levels. Your settings are kept. Progress is stored only on this device, so it cannot be recovered."
          confirmLabel="Delete progress"
          onConfirm={reset}
        />
      )}
      {message && <BodyText>{message}</BodyText>}
    </Screen>
  );
}
