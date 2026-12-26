import type { EmitEvent } from '../events';
import type { LevelPlan, PlannedSpawn } from '../levelPlan';
import { locateOnRoute } from '../math/route';
import type { GameState } from '../state';
import { TIME_EPSILON } from '../time';
import { addGold } from './economySystem';

/** Spawns wait for space when this many enemies are active. */
export const MAX_ACTIVE_ENEMIES = 100;

/** What starting the next wave now pays, for the seconds it skips. Endless battles only. */
export function getEarlyStartGold({ wave }: GameState, plan: LevelPlan): number {
  if (!plan.endless || wave.status !== 'countdown') return 0;
  return Math.floor(Math.max(wave.countdownSeconds, 0) * plan.endless.earlyStartGoldPerSecond);
}

/** Starts the pending wave. Does nothing while a wave is already running. */
export function startWave(state: GameState, plan: LevelPlan, emit: EmitEvent): void {
  const { wave } = state;
  const planned = plan.getWave(wave.index);
  if (!planned || (wave.status !== 'waiting' && wave.status !== 'countdown')) return;
  addGold(state, getEarlyStartGold(state, plan), emit);
  state.phase = 'playing';
  wave.status = 'active';
  wave.countdownSeconds = 0;
  wave.elapsedSeconds = 0;
  wave.spawnedCount = 0;
  emit({ type: 'WaveStarted', waveId: planned.id });
}

export function updateWaves(
  state: GameState,
  plan: LevelPlan,
  deltaSeconds: number,
  emit: EmitEvent,
): void {
  const { wave } = state;
  if (wave.status === 'countdown') {
    wave.countdownSeconds -= deltaSeconds;
    if (wave.countdownSeconds <= TIME_EPSILON) startWave(state, plan, emit);
  }
  if (wave.status !== 'active') return;

  const { spawns = [], healthMultiplier = 1 } = plan.getWave(wave.index) ?? {};
  while (state.enemies.size < MAX_ACTIVE_ENEMIES) {
    const next = spawns[wave.spawnedCount];
    if (!next || next.timeSeconds > wave.elapsedSeconds + TIME_EPSILON) break;
    spawnEnemy(state, plan, next, healthMultiplier, emit);
    wave.spawnedCount++;
  }
  wave.elapsedSeconds += deltaSeconds;
}

function spawnEnemy(
  state: GameState,
  plan: LevelPlan,
  { enemy, pathId }: PlannedSpawn,
  healthMultiplier: number,
  emit: EmitEvent,
): void {
  const route = plan.routes.get(pathId);
  if (!route) throw new Error(`Unknown path "${pathId}"`);
  const id = `enemy-${state.nextEnemyNumber++}`;
  const maxHealth = enemy.maxHealth * healthMultiplier;
  state.enemies.set(id, {
    id,
    definitionId: enemy.id,
    pathId,
    routeLength: route.length,
    movementClass: enemy.movementClass,
    resistances: enemy.resistances,
    isBoss: enemy.isBoss,
    contactAttack: enemy.contactAttack,
    speed: enemy.speed,
    leakDamage: enemy.leakDamage,
    goldReward: enemy.goldReward,
    maxHealth,
    health: maxHealth,
    distanceTravelled: 0,
    slow: null,
    heldSeconds: 0,
    contactCooldownSeconds: 0,
    special: enemy.special,
    specialCooldownSeconds: enemy.special?.cooldownSeconds ?? 0,
    windupSeconds: 0,
    isImmuneToSlow: enemy.isImmuneToSlow ?? false,
    burrow: enemy.burrow,
    isUnderground: false,
    burrowSeconds: enemy.burrow?.surfaceSeconds ?? 0,
    ...locateOnRoute(route, 0),
  });
  emit({ type: 'EnemySpawned', enemyId: id, definitionId: enemy.id });
}

/** Counts enemies of the current wave that are active or still to spawn. */
export function countRemainingEnemies(state: GameState, plan: LevelPlan): number {
  if (state.wave.status !== 'active') return state.enemies.size;
  const total = plan.getWave(state.wave.index)?.spawns.length ?? 0;
  return total - state.wave.spawnedCount + state.enemies.size;
}
