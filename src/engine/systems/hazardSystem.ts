import type { EmitEvent } from '../events';
import type { LevelPlan } from '../levelPlan';
import { distanceSquared } from '../math/geometry';
import type { GameState, HazardState } from '../state';
import { TIME_EPSILON } from '../time';

export function createHazardStates(hazards: LevelPlan['hazards']): HazardState[] {
  return hazards.map(({ id, name, position, radius, ...timing }) => ({
    id,
    name,
    position,
    radius,
    timing,
    cooldownSeconds: timing.cooldownSeconds,
    windupSeconds: 0,
  }));
}

/**
 * Runs each hazard's cycle: cooldown, visible warning, then the strike. The cooldown only runs
 * during a wave, so nothing freezes while the player prepares. A warning always runs to its end.
 */
export function updateHazards(state: GameState, deltaSeconds: number, emit: EmitEvent): void {
  for (const hazard of state.hazards) {
    if (hazard.windupSeconds > 0) {
      hazard.windupSeconds -= deltaSeconds;
      if (hazard.windupSeconds > TIME_EPSILON) continue;
      strike(state, hazard, emit);
      continue;
    }
    if (state.wave.status !== 'active') continue;
    hazard.cooldownSeconds -= deltaSeconds;
    if (hazard.cooldownSeconds > TIME_EPSILON) continue;
    hazard.windupSeconds = hazard.timing.warningSeconds;
    emit({ type: 'HazardWarning', hazardId: hazard.id });
  }
}

/** Freezes every tower in reach, except those that a hero ability is boosting. */
function strike(state: GameState, hazard: HazardState, emit: EmitEvent): void {
  const { id, position, radius, timing } = hazard;
  hazard.windupSeconds = 0;
  hazard.cooldownSeconds = timing.cooldownSeconds;
  for (const tower of state.towers.values()) {
    if (tower.boost || distanceSquared(tower.position, position) > radius * radius) continue;
    tower.stunnedSeconds = Math.max(tower.stunnedSeconds, timing.freezeSeconds);
  }
  emit({ type: 'HazardStruck', hazardId: id, position, radius });
}
