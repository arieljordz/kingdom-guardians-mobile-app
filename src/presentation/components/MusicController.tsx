import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { setAudioActive, setMusicTrack } from '@/application/audio';

/** Picks the music for the current screen and stops it in the background. */
export function MusicController() {
  const track = usePathname().startsWith('/game/') ? 'battle' : 'menu';

  useEffect(() => setMusicTrack(track), [track]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) =>
      setAudioActive(status === 'active'),
    );
    return () => subscription.remove();
  }, []);

  return null;
}
