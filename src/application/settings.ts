import type { GameSettings } from '@/domain/settings';
import type { SqlDatabase } from '@/infrastructure/database/SqlDatabase';
import { SettingsRepository } from '@/infrastructure/repositories/SettingsRepository';
import { useSettingsStore } from '@/store/settingsStore';

import { applyAudioSettings } from './audio';

let repository: SettingsRepository | null = null;

export async function startSettings(database: SqlDatabase): Promise<void> {
  repository = new SettingsRepository(database);
  const settings = await repository.get();
  useSettingsStore.setState({ settings, hasSaveError: false });
  applyAudioSettings(settings);
}

/** Applies a change at once, then saves it. */
export async function updateSettings(change: Partial<GameSettings>): Promise<void> {
  const settings = { ...useSettingsStore.getState().settings, ...change };
  useSettingsStore.setState({ settings });
  applyAudioSettings(settings);
  try {
    if (!repository) throw new Error('Settings were used before the app started');
    await repository.save(settings);
    useSettingsStore.setState({ hasSaveError: false });
  } catch (error) {
    console.error('Could not save the settings', error);
    useSettingsStore.setState({ hasSaveError: true });
  }
}
