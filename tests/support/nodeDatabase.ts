/// <reference types="node" />
import { DatabaseSync } from 'node:sqlite';

import type { SqlDatabase, SqlValue } from '@/infrastructure/database/SqlDatabase';

/** A real SQLite database for tests. Pass a file path to test reopening. */
export class NodeDatabase implements SqlDatabase {
  private readonly database: DatabaseSync;

  constructor(path = ':memory:') {
    this.database = new DatabaseSync(path);
    this.database.exec('PRAGMA foreign_keys = ON;');
  }

  async exec(sql: string): Promise<void> {
    this.database.exec(sql);
  }

  async run(sql: string, params: SqlValue[] = []): Promise<number> {
    return Number(this.database.prepare(sql).run(...params).changes);
  }

  async all(sql: string, params: SqlValue[] = []): Promise<unknown[]> {
    return this.database.prepare(sql).all(...params);
  }

  async transaction(task: () => Promise<void>): Promise<void> {
    this.database.exec('BEGIN');
    try {
      await task();
      this.database.exec('COMMIT');
    } catch (error) {
      this.database.exec('ROLLBACK');
      throw error;
    }
  }

  close(): void {
    this.database.close();
  }
}
