import { getCampaignOrder, isEndlessMapUnlocked } from '@/content';
import type { EndlessResult } from '@/domain/endless';
import type { LevelResult } from '@/domain/progression';
import { runMigrations } from '@/infrastructure/database/migrations';
import type { SqlDatabase } from '@/infrastructure/database/SqlDatabase';
import { EndlessRepository } from '@/infrastructure/repositories/EndlessRepository';
import { ProgressRepository } from '@/infrastructure/repositories/ProgressRepository';
import { useProgressStore } from '@/store/progressStore';

/** What a finished battle leaves behind. */
export type BattleResult = LevelResult | EndlessResult;

interface Repositories {
  readonly progress: ProgressRepository;
  readonly endless: EndlessRepository;
}

let repositories: Repositories | null = null;

function getRepositories(): Repositories {
  if (!repositories) throw new Error('Progress was used before the app started');
  return repositories;
}

async function publishProgress(): Promise<void> {
  const { progress, endless } = getRepositories();
  const { setLevels, setEndlessRecords } = useProgressStore.getState();
  setLevels(await progress.getAll());
  setEndlessRecords(await endless.getAll());
}

/** Prepares the save database and loads the player's progress. */
export async function startProgress(database: SqlDatabase): Promise<void> {
  await runMigrations(database);
  repositories = {
    progress: new ProgressRepository(database, getCampaignOrder()),
    endless: new EndlessRepository(database),
  };
  await repositories.progress.initialize();
  await publishProgress();
}

/** Keeps the best result. An endless run can be saved after every wave. */
export async function saveBattleResult(result: BattleResult): Promise<void> {
  const { progress, endless } = getRepositories();
  if (result.outcome === 'endless') {
    if (!isEndlessMapUnlocked(result.mapId, useProgressStore.getState().levels)) {
      throw new Error(`Endless map "${result.mapId}" is not unlocked`);
    }
    await endless.save(result);
  } else {
    await progress.saveResult(result);
  }
  await publishProgress();
}

/** Permanently deletes progress. The UI must ask for confirmation first. */
export async function resetProgress(): Promise<void> {
  await getRepositories().progress.reset();
  await publishProgress();
}
