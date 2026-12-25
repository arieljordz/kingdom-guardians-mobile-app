import { create } from 'zustand';

import { DEFAULT_SETTINGS, type GameSettings } from '@/domain/settings';

interface SettingsState {
  settings: GameSettings;
  /** True when the latest change could not be saved. It still applies until the app closes. */
  hasSaveError: boolean;
}

export const useSettingsStore = create<SettingsState>(() => ({
  settings: DEFAULT_SETTINGS,
  hasSaveError: false,
}));
