export type GameEvent =
  | { readonly type: 'WaveStarted'; readonly waveId: string }
  | { readonly type: 'WaveCompleted'; readonly waveId: string }
  | { readonly type: 'EnemySpawned'; readonly enemyId: string; readonly definitionId: string }
  | { readonly type: 'EnemyEscaped'; readonly enemyId: string; readonly leakDamage: number }
  | { readonly type: 'LifeChanged'; readonly lives: number }
  | { readonly type: 'LevelWon' }
  | { readonly type: 'LevelLost' };

export type EmitEvent = (event: GameEvent) => void;
