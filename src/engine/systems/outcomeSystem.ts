import type { EmitEvent } from '../events';
import type { LevelPlan } from '../levelPlan';
import type { GameState } from '../state';

/** Checks defeat before victory, so losing the last life always loses the level. */
export function resolveOutcome(state: GameState, plan: LevelPlan, emit: EmitEvent): void {
  if (state.lives <= 0) {
    state.phase = 'defeat';
    emit({ type: 'LevelLost' });
    return;
  }

  const { wave } = state;
  const current = plan.getWave(wave.index);
  if (wave.status !== 'active' || !current) return;
  if (wave.spawnedCount < current.spawns.length || state.enemies.size > 0) return;

  emit({ type: 'WaveCompleted', waveId: current.id });
  returnLives(state, plan, current.livesReward, emit);
  const next = plan.getWave(wave.index + 1);
  if (next) {
    wave.index++;
    wave.status = 'countdown';
    wave.countdownSeconds = next.countdownSeconds;
  } else {
    wave.status = 'finished';
    state.phase = 'victory';
    emit({ type: 'LevelWon' });
  }
}

/** Never gives more lives than the battle started with. */
function returnLives(state: GameState, plan: LevelPlan, reward: number, emit: EmitEvent): void {
  const lives = Math.min(state.lives + reward, plan.startingLives);
  if (lives === state.lives) return;
  state.lives = lives;
  emit({ type: 'LifeChanged', lives });
}
