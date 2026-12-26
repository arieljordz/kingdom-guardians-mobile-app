import type { TowerDefinition } from '@/content/schemas/tower';
import { reinforceTier } from '@/domain/endless';

import type { EmitEvent } from '../events';
import type { LevelPlan } from '../levelPlan';
import type { EnemyState, GameState, TowerState } from '../state';
import { isValidTarget, selectTarget, type TargetingPolicy } from '../targeting';
import { TIME_EPSILON } from '../time';

/** Towers hold their fire while this many projectiles are in flight. */
export const MAX_ACTIVE_PROJECTILES = 200;

export function getTowerStats(tower: TowerState, plan: LevelPlan) {
  const definition = plan.towers.get(tower.definitionId);
  const tier = definition?.tiers[tower.tierIndex];
  if (!definition || !tier) throw new Error(`Tower "${tower.id}" has no valid definition`);
  if (!plan.endless) return { definition, tier };
  const { reinforcement } = plan.endless;
  return { definition, tier: reinforceTier(tier, tower.reinforcements, reinforcement) };
}

export function setTargeting(state: GameState, towerId: string, policy: TargetingPolicy): void {
  const tower = state.towers.get(towerId);
  if (!tower) return;
  tower.targeting = policy;
  tower.targetId = null;
}

export function updateTowers(
  state: GameState,
  plan: LevelPlan,
  deltaSeconds: number,
  emit: EmitEvent,
): void {
  for (const tower of state.towers.values()) {
    const { definition, tier } = getTowerStats(tower, plan);
    const attackSpeed = 1 + (tower.boost?.attackSpeedBonus ?? 0);
    tower.cooldownSeconds = Math.max(tower.cooldownSeconds - deltaSeconds * attackSpeed, 0);
    updateBoost(tower, deltaSeconds);
    if (tower.stunnedSeconds > 0) {
      tower.stunnedSeconds = Math.max(tower.stunnedSeconds - deltaSeconds, 0);
      if (tower.stunnedSeconds > TIME_EPSILON) continue;
      tower.stunnedSeconds = 0;
    }

    const target = acquireTarget(state, tower, definition, tier.range);
    tower.targetId = target?.id ?? null;
    if (!target || tower.cooldownSeconds > TIME_EPSILON) continue;
    if (state.projectiles.size >= MAX_ACTIVE_PROJECTILES) continue;

    const id = `projectile-${state.nextProjectileNumber++}`;
    state.projectiles.set(id, {
      id,
      towerDefinitionId: definition.id,
      speed: definition.projectileSpeed,
      damage: tier.damage,
      damageType: definition.damageType,
      targets: definition.targets,
      areaRadius: tier.areaRadius,
      slow: tier.slow,
      targetId: target.id,
      destination: target.position,
      position: tower.position,
    });
    tower.cooldownSeconds = tier.cooldownSeconds;
    emit({
      type: 'TowerFired',
      towerId: tower.id,
      towerDefinitionId: definition.id,
      targetId: target.id,
    });
  }
}

function updateBoost(tower: TowerState, deltaSeconds: number): void {
  if (!tower.boost) return;
  tower.boost.remainingSeconds -= deltaSeconds;
  if (tower.boost.remainingSeconds <= TIME_EPSILON) tower.boost = null;
}

/** Keeps the current target while it stays valid; otherwise picks a new one. */
function acquireTarget(
  state: GameState,
  tower: TowerState,
  definition: TowerDefinition,
  range: number,
): EnemyState | null {
  const area = { center: tower.position, radius: range, movementClasses: definition.targets };
  const current = tower.targetId === null ? undefined : state.enemies.get(tower.targetId);
  if (current && isValidTarget(current, area)) return current;
  return selectTarget(state.enemies.values(), area, tower.targeting);
}
