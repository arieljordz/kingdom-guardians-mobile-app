import type { Vec2 } from './math/geometry';
import type { BuildProblem } from './systems/buildSystem';
import type { HeroProblem } from './systems/heroSystem';
import type { TowerProblem } from './systems/upgradeSystem';

export type GameEvent =
  | { readonly type: 'WaveStarted'; readonly waveId: string }
  | { readonly type: 'WaveCompleted'; readonly waveId: string }
  | { readonly type: 'EnemySpawned'; readonly enemyId: string; readonly definitionId: string }
  | { readonly type: 'EnemyDamaged'; readonly enemyId: string; readonly amount: number }
  | {
      readonly type: 'EnemyDefeated';
      readonly enemyId: string;
      readonly definitionId: string;
      readonly goldReward: number;
      readonly position: Vec2;
    }
  | {
      readonly type: 'EnemyEscaped';
      readonly enemyId: string;
      readonly definitionId: string;
      readonly leakDamage: number;
    }
  | {
      readonly type: 'TowerBuilt';
      readonly towerId: string;
      readonly definitionId: string;
      readonly padId: string;
    }
  | { readonly type: 'BuildRejected'; readonly padId: string; readonly problem: BuildProblem }
  | { readonly type: 'TowerUpgraded'; readonly towerId: string; readonly level: number }
  | {
      readonly type: 'TowerSold';
      readonly towerId: string;
      readonly padId: string;
      readonly refund: number;
    }
  | { readonly type: 'TowerRejected'; readonly towerId: string; readonly problem: TowerProblem }
  | { readonly type: 'HeroAttacked'; readonly targetId: string }
  | { readonly type: 'HeroDamaged'; readonly enemyId: string; readonly health: number }
  | { readonly type: 'HeroDefeated' }
  | { readonly type: 'HeroRespawned' }
  | {
      readonly type: 'HeroAbilityActivated';
      readonly abilityId: string;
      readonly position: Vec2;
      readonly radius: number;
    }
  | { readonly type: 'HeroRejected'; readonly problem: HeroProblem }
  | {
      readonly type: 'TowerFired';
      readonly towerId: string;
      readonly towerDefinitionId: string;
      readonly targetId: string;
    }
  | {
      readonly type: 'ProjectileHit';
      readonly towerDefinitionId: string;
      readonly position: Vec2;
      readonly areaRadius: number | undefined;
    }
  | { readonly type: 'SpecialAttackWarning'; readonly enemyId: string }
  | { readonly type: 'SpecialAttackInterrupted'; readonly enemyId: string }
  | {
      readonly type: 'SpecialAttackStruck';
      readonly enemyId: string;
      readonly definitionId: string;
      readonly position: Vec2;
      readonly radius: number;
    }
  | { readonly type: 'HazardWarning'; readonly hazardId: string }
  | {
      readonly type: 'HazardStruck';
      readonly hazardId: string;
      readonly position: Vec2;
      readonly radius: number;
    }
  | { readonly type: 'GoldChanged'; readonly gold: number }
  | { readonly type: 'LifeChanged'; readonly lives: number }
  | { readonly type: 'LevelWon' }
  | { readonly type: 'LevelLost' };

export type EmitEvent = (event: GameEvent) => void;
