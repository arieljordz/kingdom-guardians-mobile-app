import type { GameEvent } from '@/engine/events';
import type { Vec2 } from '@/engine/math/geometry';
import type { GameSnapshot } from '@/engine/snapshot';

import { HERO_ATTACK_SHEET, TOWER_ATTACKS, type TowerAttack } from './battleManifest';

/** Shorter than the fastest attacks, so every animation ends before the next one starts. */
const SHOT_SECONDS = 0.5;
const BLOW_SECONDS = 0.5;

interface Shot {
  readonly sheet: TowerAttack;
  /** Row of the sheet: 0 is right, then clockwise in steps of 45 degrees. */
  readonly direction: number;
  readonly startedAt: number;
}

interface Blow {
  readonly isFacingLeft: boolean;
  readonly startedAt: number;
}

export function getDirection(from: Vec2, to: Vec2, directions: number): number {
  const turn = Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI * 2);
  return (Math.round(turn * directions) + directions) % directions;
}

/**
 * Remembers who is attacking, because snapshots only hold positions. Frames follow the
 * simulation's clock, so they freeze on pause and keep up at double speed.
 */
export class BattleActions {
  private readonly shots = new Map<string, Shot>();
  private blow: Blow | null = null;

  update(events: readonly GameEvent[], battle: GameSnapshot): void {
    const startedAt = battle.elapsedSeconds;
    const findEnemy = (id: string): Vec2 | undefined => {
      const enemy = battle.enemies.find((one) => one.id === id);
      if (enemy) return enemy.position;
      // The attack may have defeated it at once.
      for (const event of events) {
        if (event.type === 'EnemyDefeated' && event.enemyId === id) return event.position;
      }
      return undefined;
    };
    for (const event of events) {
      if (event.type === 'TowerFired') {
        const tower = battle.towers.find(({ id }) => id === event.towerId);
        const target = findEnemy(event.targetId);
        const sheet = TOWER_ATTACKS[event.towerDefinitionId];
        if (!tower || !target || !sheet) continue;
        const direction = getDirection(tower.position, target, sheet.directions);
        this.shots.set(event.towerId, { sheet, direction, startedAt });
      } else if (event.type === 'HeroAttacked') {
        const target = findEnemy(event.targetId);
        if (!target) continue;
        this.blow = { isFacingLeft: target.x < battle.hero.position.x, startedAt };
      } else if (event.type === 'HeroDefeated') {
        this.blow = null;
      } else if (event.type === 'TowerUpgraded' || event.type === 'TowerSold') {
        // The new picture grows out of the ground in its first pose.
        this.shots.delete(event.towerId);
      }
    }
  }

  /** The frame of a tower's attack sheet, or null before its first shot. */
  getTowerFrame(towerId: string, elapsedSeconds: number, isStill: boolean): number | null {
    const shot = this.shots.get(towerId);
    if (!shot) return null;
    const { columns } = shot.sheet;
    const progress = (elapsedSeconds - shot.startedAt) / SHOT_SECONDS;
    // The shot leaves at once, so the animation starts after the first step and ends on it.
    const step = isStill || progress >= 1 ? 0 : 1 + Math.floor(progress * (columns - 1));
    return shot.direction * columns + step;
  }

  /** The hero's blow, or null when there is none going on. */
  getHeroBlow(elapsedSeconds: number): { frame: number; isFacingLeft: boolean } | null {
    if (!this.blow) return null;
    const progress = (elapsedSeconds - this.blow.startedAt) / BLOW_SECONDS;
    if (progress >= 1) return null;
    return {
      frame: Math.floor(progress * HERO_ATTACK_SHEET.frames),
      isFacingLeft: this.blow.isFacingLeft,
    };
  }
}
