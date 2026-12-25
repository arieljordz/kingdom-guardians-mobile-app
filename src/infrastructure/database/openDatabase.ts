import { deleteDatabaseAsync, openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import type { SqlDatabase, SqlValue } from './SqlDatabase';

const DATABASE_NAME = 'kingdom-guardians.db';

let connection: SQLiteDatabase | null = null;

/**
 * Opens the save database. Foreign keys are enabled per connection and must be
 * set outside any transaction, so this runs before migrations.
 */
export async function openDatabase(): Promise<SqlDatabase> {
  connection ??= await openDatabaseAsync(DATABASE_NAME);
  await connection.execAsync('PRAGMA foreign_keys = ON;');
  const row = await connection.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys;');
  if (row?.foreign_keys !== 1) {
    throw new Error('SQLite foreign keys could not be enabled');
  }
  return new ExpoDatabase(connection);
}

/** Permanently deletes the save file. Only for recovery when it cannot be opened. */
export async function deleteDatabase(): Promise<void> {
  await connection?.closeAsync();
  connection = null;
  await deleteDatabaseAsync(DATABASE_NAME);
}

class ExpoDatabase implements SqlDatabase {
  private lastTransaction: Promise<void> = Promise.resolve();

  constructor(private readonly database: SQLiteDatabase) {}

  exec(sql: string): Promise<void> {
    return this.database.execAsync(sql);
  }

  async run(sql: string, params: SqlValue[] = []): Promise<number> {
    return (await this.database.runAsync(sql, params)).changes;
  }

  all(sql: string, params: SqlValue[] = []): Promise<unknown[]> {
    return this.database.getAllAsync(sql, params);
  }

  /** Runs transactions one at a time, because they share a single connection. */
  transaction(task: () => Promise<void>): Promise<void> {
    const run = () => this.database.withTransactionAsync(task);
    // A failed transaction is reported to its own caller and must not block the next one.
    const result = this.lastTransaction.then(run, run);
    this.lastTransaction = result;
    return result;
  }
}
