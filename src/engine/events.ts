import type { BuildProblem } from './systems/buildSystem';

export type GameEvent =
  | { readonly type: 'WaveStarted'; readonly waveId: string }
  | { readonly type: 'WaveCompleted'; readonly waveId: string }
  | { readonly type: 'EnemySpawned'; readonly enemyId: string; readonly definitionId: string }
  | { readonly type: 'EnemyDamaged'; readonly enemyId: string; readonly amount: number }
  | { readonly type: 'EnemyDefeated'; readonly enemyId: string; readonly goldReward: number }
  | { readonly type: 'EnemyEscaped'; readonly enemyId: string; readonly leakDamage: number }
  | {
      readonly type: 'TowerBuilt';
      readonly towerId: string;
      readonly definitionId: string;
      readonly padId: string;
    }
  | { readonly type: 'BuildRejected'; readonly padId: string; readonly problem: BuildProblem }
  | { readonly type: 'TowerFired'; readonly towerId: string; readonly targetId: string }
  | { readonly type: 'GoldChanged'; readonly gold: number }
  | { readonly type: 'LifeChanged'; readonly lives: number }
  | { readonly type: 'LevelWon' }
  | { readonly type: 'LevelLost' };

export type EmitEvent = (event: GameEvent) => void;
