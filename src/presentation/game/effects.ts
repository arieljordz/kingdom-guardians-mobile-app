import type { GameEvent } from '@/engine/events';
import type { Vec2 } from '@/engine/math/geometry';
import { colors } from '@/presentation/theme/theme';

import { getTowerLook } from './towerLooks';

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

function ring(position: Vec2, radius: number, color: string, durationSeconds: number): Effect {
  return { kind: 'ring', position, radius, color, durationSeconds, ageSeconds: 0 };
}

/** With reduced effects, only the ones that carry information are shown. */
export function createEffect(event: GameEvent, isReduced: boolean): Effect | null {
  switch (event.type) {
    case 'HeroAbilityActivated':
      return ring(event.position, event.radius, colors.accent, 0.5);
    case 'SpecialAttackStruck':
      return ring(event.position, event.radius, colors.danger, 0.5);
    case 'ProjectileHit':
      if (isReduced) return null;
      return ring(
        event.position,
        event.areaRadius ?? HIT_RADIUS,
        getTowerLook(event.towerDefinitionId).color,
        event.areaRadius ? 0.35 : 0.2,
      );
    case 'EnemyDefeated':
      if (isReduced) return null;
      return { ...ring(event.position, DEFEAT_RADIUS, colors.accent, 0.45), kind: 'burst' };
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

  add(events: readonly GameEvent[], isReduced: boolean): void {
    for (const event of events) {
      const effect = createEffect(event, isReduced);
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
