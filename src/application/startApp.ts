import { getCatalog } from '@/content';
import { deleteDatabase, openDatabase } from '@/infrastructure/database/openDatabase';

import { startProgress } from './progress';

/** Validates bundled content, then opens the save data. Rejects if either fails. */
export async function startApp(): Promise<void> {
  getCatalog();
  await startProgress(await openDatabase());
}

/** Recovery for save data that cannot be read. The UI must ask for confirmation first. */
export async function eraseSaveData(): Promise<void> {
  await deleteDatabase();
}
