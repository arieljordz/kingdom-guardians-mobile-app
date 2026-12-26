import type { GameEvent } from '@/engine/events';
import type { Vec2 } from '@/engine/math/geometry';
import { colors } from '@/presentation/theme/colors';

import { battleManifest, EFFECT_SIZES, HIT_ANIMATIONS } from './battleManifest';
import { getTowerColor } from './towerLooks';

export interface Effect {
  /** `ring` grows to its radius. `burst` throws small dots outwards. */
  readonly kind: 'ring' | 'burst';
  readonly position: Vec2;
  readonly radius: number;
  readonly color: string;
  readonly durationSeconds: number;
  /** Drawn instead of the plain shape when its picture is available. */
  readonly animation?: {
    readonly key: string;
    /** The unit it shows, which decides the way it faces. */
    readonly unitId?: string;
    /** Set when the picture is scaled to the radius. */
    readonly isArea?: boolean;
    /** Lies on the ground, below everyone who stands there. */
    readonly isOnGround?: boolean;
    /** Keeps the ring, whose size tells who is affected. */
    readonly hasRing?: boolean;
  };
  ageSeconds: number;
}

/** The oldest effects are dropped above this, so a busy wave cannot slow the game down. */
export const MAX_EFFECTS = 40;

const HIT_RADIUS = 20;
const DEFEAT_RADIUS = 46;
const BUILD_RADIUS = 88;
const FALL_SECONDS = 0.7;
const BOSS_FALL_SECONDS = 1.2;
const BOSS_IDS: ReadonlySet<string> = new Set(['forest-guardian', 'dragon']);
/** The picture of each boss's special attack. */
const STRIKE_ANIMATIONS: Readonly<Record<string, string>> = {
  'forest-guardian': 'effects/root-slam',
  dragon: 'effects/fire-breath',
};
/** How long the pictures last. Plain shapes are shorter, because there is less to see. */
const SECONDS = { hit: 0.25, area: 0.45, ability: 0.9, slam: 0.9, build: 0.55, upgrade: 0.7 };

type FindTower = (towerId: string) => Vec2 | undefined;

function ring(position: Vec2, radius: number, color: string, durationSeconds: number): Effect {
  return { kind: 'ring', position, radius, color, durationSeconds, ageSeconds: 0 };
}

function burst(position: Vec2, radius: number, color: string): Effect {
  return { ...ring(position, radius, color, 0.45), kind: 'burst' };
}

/** Adds a picture to a plain shape, which stays as it is when there is none. */
function animate(
  shape: Effect,
  key: string | undefined,
  durationSeconds: number,
  options: Omit<NonNullable<Effect['animation']>, 'key'> = {},
): Effect {
  if (!key || !battleManifest.has(key)) return shape;
  const isArea = EFFECT_SIZES[key] === 'area';
  return { ...shape, durationSeconds, animation: { key, isArea, ...options } };
}

/** With reduced effects, only the ones that carry information are shown, as plain shapes. */
export function createEffect(
  event: GameEvent,
  isReduced: boolean,
  findTower: FindTower = () => undefined,
): Effect | null {
  switch (event.type) {
    case 'HeroAbilityActivated': {
      const area = ring(event.position, event.radius, colors.battlefield.boost, 0.5);
      if (isReduced) return area;
      return animate(area, `effects/${event.abilityId}`, SECONDS.ability, { hasRing: true });
    }
    case 'SpecialAttackStruck': {
      const area = ring(event.position, event.radius, colors.battlefield.danger, 0.5);
      if (isReduced) return area;
      const options = { hasRing: true, isOnGround: true };
      return animate(area, STRIKE_ANIMATIONS[event.definitionId], SECONDS.slam, options);
    }
    case 'HazardStruck': {
      const area = ring(event.position, event.radius, colors.battlefield.frost, 0.6);
      if (isReduced) return area;
      const options = { hasRing: true, isOnGround: true };
      return animate(area, 'effects/frost-hit', SECONDS.slam, options);
    }
    case 'TowerBuilt':
    case 'TowerUpgraded': {
      const position = findTower(event.towerId);
      if (isReduced || !position) return null;
      if (event.type === 'TowerBuilt') {
        const dust = burst(position, BUILD_RADIUS, colors.battlefield.dust);
        return animate(dust, 'effects/build-dust', SECONDS.build);
      }
      const light = ring(position, BUILD_RADIUS, colors.battlefield.boost, 0.45);
      return animate(light, 'effects/upgrade', SECONDS.upgrade);
    }
    case 'ProjectileHit': {
      if (isReduced) return null;
      const hit = ring(
        event.position,
        event.areaRadius ?? HIT_RADIUS,
        getTowerColor(event.towerDefinitionId),
        event.areaRadius ? 0.35 : 0.2,
      );
      const seconds = event.areaRadius ? SECONDS.area : SECONDS.hit;
      return animate(hit, HIT_ANIMATIONS[event.towerDefinitionId], seconds);
    }
    case 'EnemyDefeated': {
      if (isReduced) return null;
      const defeat = burst(event.position, DEFEAT_RADIUS, colors.battlefield.boost);
      const seconds = BOSS_IDS.has(event.definitionId) ? BOSS_FALL_SECONDS : FALL_SECONDS;
      return animate(defeat, `enemies/${event.definitionId}-defeat`, seconds, {
        unitId: event.enemyId,
        isOnGround: true,
      });
    }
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
