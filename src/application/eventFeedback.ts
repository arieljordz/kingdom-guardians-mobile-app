import type { GameEvent } from '@/engine/events';

export type SoundId =
  | 'shot-archer'
  | 'shot-mage'
  | 'shot-cannon'
  | 'shot-frost'
  | 'enemy-defeated'
  | 'life-lost'
  | 'build'
  | 'upgrade'
  | 'sell'
  | 'wave-start'
  | 'ability'
  | 'boss-warning'
  | 'boss-strike'
  | 'hero-defeated'
  | 'victory'
  | 'defeat';

export type MusicTrack = 'menu' | 'battle';
export type HapticId = 'light' | 'warning' | 'success';

const SHOT_SOUNDS: Record<string, SoundId> = {
  archer: 'shot-archer',
  mage: 'shot-mage',
  cannon: 'shot-cannon',
  frost: 'shot-frost',
};

export function getEventSound(event: GameEvent): SoundId | null {
  switch (event.type) {
    case 'TowerFired':
      return SHOT_SOUNDS[event.towerDefinitionId] ?? 'shot-archer';
    case 'EnemyDefeated':
      return 'enemy-defeated';
    case 'EnemyEscaped':
      return 'life-lost';
    case 'TowerBuilt':
      return 'build';
    case 'TowerUpgraded':
      return 'upgrade';
    case 'TowerSold':
      return 'sell';
    case 'WaveStarted':
      return 'wave-start';
    case 'HeroAbilityActivated':
      return 'ability';
    case 'SpecialAttackWarning':
    case 'HazardWarning':
      return 'boss-warning';
    case 'SpecialAttackStruck':
      return 'boss-strike';
    case 'HazardStruck':
      return 'shot-frost';
    case 'HeroDefeated':
      return 'hero-defeated';
    case 'LevelWon':
      return 'victory';
    case 'LevelLost':
      return 'defeat';
    default:
      return null;
  }
}

/** Vibrates only for the player's own actions and for things that need attention. */
export function getEventHaptic(event: GameEvent): HapticId | null {
  switch (event.type) {
    case 'TowerBuilt':
    case 'TowerUpgraded':
    case 'TowerSold':
    case 'HeroAbilityActivated':
      return 'light';
    case 'EnemyEscaped':
    case 'SpecialAttackWarning':
    case 'HazardWarning':
    case 'HeroDefeated':
    case 'LevelLost':
      return 'warning';
    case 'LevelWon':
      return 'success';
    default:
      return null;
  }
}
