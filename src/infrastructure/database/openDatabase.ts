import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

const DATABASE_NAME = 'kingdom-guardians.db';

/**
 * Opens the save database. Foreign keys are enabled per connection and must be
 * set outside any transaction, so this runs before migrations.
 */
export async function openDatabase(): Promise<SQLiteDatabase> {
  const database = await openDatabaseAsync(DATABASE_NAME);
  await database.execAsync('PRAGMA foreign_keys = ON;');
  const row = await database.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys;');
  if (row?.foreign_keys !== 1) {
    throw new Error('SQLite foreign keys could not be enabled');
  }
  return database;
}
