import { getCatalog } from '@/content';
import { openDatabase } from '@/infrastructure/database/openDatabase';

/** Validates bundled content and opens the save database. Rejects if either fails. */
export async function startApp(): Promise<void> {
  getCatalog();
  await openDatabase();
}
