import type { GameSettings } from '@/domain/settings';
import type { GameEvent } from '@/engine/events';
import { AudioService } from '@/infrastructure/audio/AudioService';
import { vibrate } from '@/infrastructure/haptics/vibrate';
import { useSettingsStore } from '@/store/settingsStore';

import { getEventHaptic, getEventSound, type MusicTrack } from './eventFeedback';

const audio = new AudioService();

export function applyAudioSettings(settings: GameSettings): void {
  audio.configure(settings);
}

export function setMusicTrack(track: MusicTrack): void {
  audio.setTrack(track);
}

export function setAudioActive(isActive: boolean): void {
  audio.setActive(isActive);
}

/** Plays sounds and vibrations for what just happened in the battle. */
export function playEventFeedback(events: readonly GameEvent[]): void {
  const { isHapticsEnabled } = useSettingsStore.getState().settings;
  const haptics = new Set(events.map(getEventHaptic));
  for (const event of events) {
    const sound = getEventSound(event);
    if (sound) audio.play(sound);
  }
  if (!isHapticsEnabled) return;
  // One vibration per frame, with the most important kind first.
  if (haptics.has('success')) vibrate('success');
  else if (haptics.has('warning')) vibrate('warning');
  else if (haptics.has('light')) vibrate('light');
}
