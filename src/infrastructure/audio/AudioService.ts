import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import type { MusicTrack, SoundId } from '@/application/eventFeedback';
import type { GameSettings } from '@/domain/settings';

const MUSIC: Record<MusicTrack, number> = {
  menu: require('../../../assets/audio/music-menu.wav'),
  battle: require('../../../assets/audio/music-battle.wav'),
};

const SOUNDS: Record<SoundId, number> = {
  'shot-archer': require('../../../assets/audio/shot-archer.wav'),
  'shot-mage': require('../../../assets/audio/shot-mage.wav'),
  'shot-cannon': require('../../../assets/audio/shot-cannon.wav'),
  'shot-frost': require('../../../assets/audio/shot-frost.wav'),
  'enemy-defeated': require('../../../assets/audio/enemy-defeated.wav'),
  'life-lost': require('../../../assets/audio/life-lost.wav'),
  build: require('../../../assets/audio/build.wav'),
  upgrade: require('../../../assets/audio/upgrade.wav'),
  sell: require('../../../assets/audio/sell.wav'),
  'wave-start': require('../../../assets/audio/wave-start.wav'),
  ability: require('../../../assets/audio/ability.wav'),
  'boss-warning': require('../../../assets/audio/boss-warning.wav'),
  'boss-strike': require('../../../assets/audio/boss-strike.wav'),
  'hero-defeated': require('../../../assets/audio/hero-defeated.wav'),
  victory: require('../../../assets/audio/victory.wav'),
  defeat: require('../../../assets/audio/defeat.wav'),
};

/** Frequent sounds are quieter, so a busy wave does not drown out warnings. */
const QUIET_SOUNDS: ReadonlySet<SoundId> = new Set([
  'shot-archer',
  'shot-mage',
  'shot-cannon',
  'shot-frost',
  'enemy-defeated',
]);
const QUIET_GAIN = 0.45;
const MUSIC_GAIN = 0.6;
/** The same sound is not restarted more often than this. */
const MIN_REPEAT_MS = 90;

type AudioSettings = Pick<
  GameSettings,
  'isMusicEnabled' | 'musicVolume' | 'isSfxEnabled' | 'sfxVolume'
>;

/** Plays music and sounds. Audio problems are logged and never interrupt the game. */
export class AudioService {
  private settings: AudioSettings | null = null;
  private readonly soundPlayers = new Map<SoundId, AudioPlayer>();
  private readonly lastPlayedAt = new Map<SoundId, number>();
  private musicPlayer: AudioPlayer | null = null;
  private track: MusicTrack | null = null;
  private isActive = true;

  constructor() {
    setAudioModeAsync({
      playsInSilentMode: false,
      interruptionMode: 'mixWithOthers',
      allowsRecording: false,
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    }).catch(warn);
  }

  configure(settings: AudioSettings): void {
    this.settings = settings;
    this.updateMusic();
  }

  setTrack(track: MusicTrack): void {
    if (track === this.track) return;
    this.track = track;
    try {
      this.musicPlayer?.remove();
      this.musicPlayer = createAudioPlayer(MUSIC[track]);
      this.musicPlayer.loop = true;
    } catch (error) {
      this.musicPlayer = null;
      warn(error);
    }
    this.updateMusic();
  }

  /** Stops music while the app is in the background. */
  setActive(isActive: boolean): void {
    this.isActive = isActive;
    this.updateMusic();
  }

  play(sound: SoundId): void {
    if (!this.settings?.isSfxEnabled || !this.isActive) return;
    const now = Date.now();
    if (now - (this.lastPlayedAt.get(sound) ?? 0) < MIN_REPEAT_MS) return;
    this.lastPlayedAt.set(sound, now);
    try {
      let player = this.soundPlayers.get(sound);
      if (!player) {
        player = createAudioPlayer(SOUNDS[sound]);
        this.soundPlayers.set(sound, player);
      }
      player.volume = this.settings.sfxVolume * (QUIET_SOUNDS.has(sound) ? QUIET_GAIN : 1);
      player.seekTo(0).catch(warn);
      player.play();
    } catch (error) {
      warn(error);
    }
  }

  private updateMusic(): void {
    if (!this.musicPlayer || !this.settings) return;
    try {
      this.musicPlayer.volume = this.settings.musicVolume * MUSIC_GAIN;
      if (this.settings.isMusicEnabled && this.isActive) this.musicPlayer.play();
      else this.musicPlayer.pause();
    } catch (error) {
      warn(error);
    }
  }
}

function warn(error: unknown): void {
  console.warn('Audio problem', error);
}
