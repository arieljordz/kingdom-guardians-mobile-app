import type { GameEvent } from '@/engine/events';
import type { Vec2 } from '@/engine/math/geometry';
import { colors } from '@/presentation/theme/colors';

import { getTowerColor } from './towerLooks';

export interface Effect {
  /** `ring` grows to its radius. `burst` throws small dots outwards. */
  readonly kind: 'ring' | 'burst';
  readonly position: Vec2;
  readonly radius: number;
  readonly color: string;
  readonly durationSeconds: number;
  ageSeconds: number;
}

/** The oldest effects are dropped above this, so a busy wave cannot slow the game down. */
export const MAX_EFFECTS = 40;

const HIT_RADIUS = 20;
const DEFEAT_RADIUS = 46;
const BUILD_RADIUS = 88;

type FindTower = (towerId: string) => Vec2 | undefined;

function ring(position: Vec2, radius: number, color: string, durationSeconds: number): Effect {
  return { kind: 'ring', position, radius, color, durationSeconds, ageSeconds: 0 };
}

function burst(position: Vec2, radius: number, color: string): Effect {
  return { ...ring(position, radius, color, 0.45), kind: 'burst' };
}

/** With reduced effects, only the ones that carry information are shown. */
export function createEffect(
  event: GameEvent,
  isReduced: boolean,
  findTower: FindTower = () => undefined,
): Effect | null {
  switch (event.type) {
    case 'HeroAbilityActivated':
      return ring(event.position, event.radius, colors.battlefield.boost, 0.5);
    case 'SpecialAttackStruck':
      return ring(event.position, event.radius, colors.battlefield.danger, 0.5);
    case 'TowerBuilt':
    case 'TowerUpgraded': {
      const position = findTower(event.towerId);
      if (isReduced || !position) return null;
      return event.type === 'TowerBuilt'
        ? burst(position, BUILD_RADIUS, colors.battlefield.dust)
        : ring(position, BUILD_RADIUS, colors.battlefield.boost, 0.45);
    }
    case 'ProjectileHit':
      if (isReduced) return null;
      return ring(
        event.position,
        event.areaRadius ?? HIT_RADIUS,
        getTowerColor(event.towerDefinitionId),
        event.areaRadius ? 0.35 : 0.2,
      );
    case 'EnemyDefeated':
      return isReduced ? null : burst(event.position, DEFEAT_RADIUS, colors.battlefield.boost);
    default:
      return null;
  }
}

/** Short-lived visuals. They never affect the simulation. */
export class EffectLayer {
  private effects: Effect[] = [];

  get active(): readonly Effect[] {
    return this.effects;
  }

  add(events: readonly GameEvent[], isReduced: boolean, findTower?: FindTower): void {
    for (const event of events) {
      const effect = createEffect(event, isReduced, findTower);
      if (effect) this.effects.push(effect);
    }
    if (this.effects.length > MAX_EFFECTS) this.effects = this.effects.slice(-MAX_EFFECTS);
  }

  advance(deltaSeconds: number): void {
    if (this.effects.length === 0) return;
    for (const effect of this.effects) effect.ageSeconds += deltaSeconds;
    this.effects = this.effects.filter((effect) => effect.ageSeconds < effect.durationSeconds);
  }
}
