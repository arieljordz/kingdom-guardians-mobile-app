import type { HeroAbility } from '@/content/schemas/hero';

import type { EmitEvent } from '../events';
import type { LevelPlan } from '../levelPlan';
import { distanceSquared } from '../math/geometry';
import type { GameState } from '../state';
import { isValidTarget } from '../targeting';
import { TIME_EPSILON } from '../time';
import { applySlow } from './damageSystem';
import { isHeroAlive, type HeroProblem } from './heroSystem';
import { interruptSpecialAttack } from './specialAttackSystem';

/** Applies an ability around the hero, to whatever is in its radius at this moment. */
export function activateAbility(
  state: GameState,
  plan: LevelPlan,
  abilityId: string,
  emit: EmitEvent,
): void {
  const reject = (problem: HeroProblem) => emit({ type: 'HeroRejected', problem });
  const { hero } = state;

  const ability = plan.hero.definition.abilities.find(({ id }) => id === abilityId);
  if (!ability) return reject('unknown-ability');
  if (!isHeroAlive(hero)) return reject('hero-defeated');
  if ((hero.abilityCooldowns.get(abilityId) ?? 0) > TIME_EPSILON) return reject('on-cooldown');

  hero.abilityCooldowns.set(abilityId, ability.cooldownSeconds);
  emit({
    type: 'HeroAbilityActivated',
    abilityId,
    position: hero.position,
    radius: ability.radius,
  });
  switch (ability.effect) {
    case 'hold-ground-enemies':
      holdEnemies(state, ability, emit);
      break;
    case 'boost-tower-attack-speed':
      boostTowers(state, ability);
      break;
  }
}

function holdEnemies(
  state: GameState,
  ability: Extract<HeroAbility, { effect: 'hold-ground-enemies' }>,
  emit: EmitEvent,
): void {
  const { radius, durationSeconds, bossSlowFraction } = ability;
  const area = {
    center: state.hero.position,
    radius,
    movementClasses: ['ground'] as const,
  };
  for (const enemy of state.enemies.values()) {
    if (!isValidTarget(enemy, area)) continue;
    if (interruptSpecialAttack(enemy)) {
      emit({ type: 'SpecialAttackInterrupted', enemyId: enemy.id });
    }
    if (enemy.isBoss) applySlow(enemy, { fraction: bossSlowFraction, durationSeconds });
    else enemy.heldSeconds = Math.max(enemy.heldSeconds, durationSeconds);
  }
}

/** Boosts do not stack: using the ability again restarts the duration. */
function boostTowers(
  state: GameState,
  ability: Extract<HeroAbility, { effect: 'boost-tower-attack-speed' }>,
): void {
  const { radius, durationSeconds, attackSpeedBonus } = ability;
  for (const tower of state.towers.values()) {
    if (distanceSquared(tower.position, state.hero.position) > radius * radius) continue;
    tower.boost = { attackSpeedBonus, remainingSeconds: durationSeconds };
  }
}
