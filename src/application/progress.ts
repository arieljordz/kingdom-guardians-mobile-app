import { getCampaignOrder } from '@/content';
import type { LevelResult } from '@/domain/progression';
import { runMigrations } from '@/infrastructure/database/migrations';
import type { SqlDatabase } from '@/infrastructure/database/SqlDatabase';
import { ProgressRepository } from '@/infrastructure/repositories/ProgressRepository';
import { useProgressStore } from '@/store/progressStore';

let repository: ProgressRepository | null = null;

function getRepository(): ProgressRepository {
  if (!repository) throw new Error('Progress was used before the app started');
  return repository;
}

async function publishProgress(): Promise<void> {
  useProgressStore.getState().setLevels(await getRepository().getAll());
}

/** Prepares the save database and loads the player's progress. */
export async function startProgress(database: SqlDatabase): Promise<void> {
  await runMigrations(database);
  repository = new ProgressRepository(database, getCampaignOrder());
  await repository.initialize();
  await publishProgress();
}

export async function saveLevelResult(result: LevelResult): Promise<void> {
  await getRepository().saveResult(result);
  await publishProgress();
}

/** Permanently deletes progress. The UI must ask for confirmation first. */
export async function resetProgress(): Promise<void> {
  await getRepository().reset();
  await publishProgress();
}
