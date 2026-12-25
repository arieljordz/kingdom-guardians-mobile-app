import { getCatalog } from '@/content';
import { deleteDatabase, openDatabase } from '@/infrastructure/database/openDatabase';

import { startProgress } from './progress';
import { startSettings } from './settings';

/** Validates bundled content, then opens the save data. Rejects if either fails. */
export async function startApp(): Promise<void> {
  getCatalog();
  const database = await openDatabase();
  await startProgress(database);
  await startSettings(database);
}

/** Recovery for save data that cannot be read. The UI must ask for confirmation first. */
export async function eraseSaveData(): Promise<void> {
  await deleteDatabase();
}
