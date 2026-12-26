import type { EmitEvent } from '../events';
import type { LevelPlan } from '../levelPlan';
import { distanceSquared, type Vec2 } from '../math/geometry';
import { MAP_HEIGHT, MAP_WIDTH } from '../math/viewport';
import type { GameState, HeroState } from '../state';
import { selectTarget } from '../targeting';
import { TIME_EPSILON } from '../time';
import { applyDamage } from './damageSystem';

export type HeroProblem =
  'hero-defeated' | 'hero-cannot-move' | 'invalid-position' | 'unknown-ability' | 'on-cooldown';

/** Keeps the whole hero visible inside the map edge. */
export const HERO_MAP_MARGIN = 30;

export function createHeroState({ definition, startPosition }: LevelPlan['hero']): HeroState {
  return {
    health: definition.maxHealth,
    position: startPosition,
    destination: null,
    attackCooldownSeconds: 0,
    respawnSeconds: 0,
    abilityCooldowns: new Map(definition.abilities.map((ability) => [ability.id, 0])),
  };
}

export function isHeroAlive(hero: HeroState): boolean {
  return hero.health > 0;
}

/** Orders the hero to walk to a position in map units. Positions off the map are pulled inside. */
export function moveHero(
  state: GameState,
  plan: LevelPlan,
  destination: Vec2,
  emit: EmitEvent,
): void {
  const reject = (problem: HeroProblem) => emit({ type: 'HeroRejected', problem });
  if (!plan.hero.canMove) return reject('hero-cannot-move');
  if (!isHeroAlive(state.hero)) return reject('hero-defeated');
  if (!Number.isFinite(destination.x) || !Number.isFinite(destination.y)) {
    return reject('invalid-position');
  }
  state.hero.destination = {
    x: clamp(destination.x, HERO_MAP_MARGIN, MAP_WIDTH - HERO_MAP_MARGIN),
    y: clamp(destination.y, HERO_MAP_MARGIN, MAP_HEIGHT - HERO_MAP_MARGIN),
  };
}

/** Moves the hero, then resolves the hero's attack and enemy contact attacks. */
export function updateHero(
  state: GameState,
  plan: LevelPlan,
  deltaSeconds: number,
  emit: EmitEvent,
): void {
  const { hero } = state;
  for (const [abilityId, cooldown] of hero.abilityCooldowns) {
    hero.abilityCooldowns.set(abilityId, Math.max(cooldown - deltaSeconds, 0));
  }

  if (!isHeroAlive(hero)) {
    hero.respawnSeconds -= deltaSeconds;
    if (hero.respawnSeconds > TIME_EPSILON) return;
    respawn(hero, plan);
    emit({ type: 'HeroRespawned' });
  }

  walk(hero, plan.hero.definition.speed * deltaSeconds);
  attack(state, plan, deltaSeconds, emit);
  takeContactAttacks(state, plan, deltaSeconds, emit);
}

function respawn(hero: HeroState, plan: LevelPlan): void {
  hero.health = plan.hero.definition.maxHealth;
  hero.position = plan.hero.startPosition;
  hero.destination = null;
  hero.attackCooldownSeconds = 0;
  hero.respawnSeconds = 0;
}

function walk(hero: HeroState, step: number): void {
  const { position, destination } = hero;
  if (!destination) return;
  const dx = destination.x - position.x;
  const dy = destination.y - position.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= step) {
    hero.position = destination;
    hero.destination = null;
    return;
  }
  hero.position = {
    x: position.x + (dx / distance) * step,
    y: position.y + (dy / distance) * step,
  };
}

function attack(state: GameState, plan: LevelPlan, deltaSeconds: number, emit: EmitEvent): void {
  const { hero } = state;
  const stats = plan.hero.definition.attack;
  hero.attackCooldownSeconds = Math.max(hero.attackCooldownSeconds - deltaSeconds, 0);
  if (hero.attackCooldownSeconds > TIME_EPSILON) return;

  const area = { center: hero.position, radius: stats.range, movementClasses: stats.targets };
  const target = selectTarget(state.enemies.values(), area, 'closest');
  if (!target) return;
  hero.attackCooldownSeconds = stats.cooldownSeconds;
  emit({ type: 'HeroAttacked', targetId: target.id });
  applyDamage(target, stats.damage, stats.damageType, emit);
}

/** Enemies strike in passing and never stop. Held, buried or defeated enemies cannot. */
function takeContactAttacks(
  state: GameState,
  plan: LevelPlan,
  deltaSeconds: number,
  emit: EmitEvent,
): void {
  const { hero } = state;
  for (const enemy of state.enemies.values()) {
    const { contactAttack } = enemy;
    if (!contactAttack) continue;
    enemy.contactCooldownSeconds = Math.max(enemy.contactCooldownSeconds - deltaSeconds, 0);
    if (enemy.contactCooldownSeconds > TIME_EPSILON) continue;
    if (enemy.health <= 0 || enemy.heldSeconds > 0 || enemy.isUnderground) continue;
    const range = contactAttack.range;
    if (distanceSquared(enemy.position, hero.position) > range * range) continue;

    enemy.contactCooldownSeconds = contactAttack.cooldownSeconds;
    hero.health = Math.max(hero.health - contactAttack.damage, 0);
    emit({ type: 'HeroDamaged', enemyId: enemy.id, health: hero.health });
    if (hero.health > 0) continue;

    hero.destination = null;
    hero.respawnSeconds = plan.hero.definition.respawnSeconds;
    emit({ type: 'HeroDefeated' });
    return;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
