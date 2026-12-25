export type SqlValue = string | number | null;

/** The small part of SQLite the app uses, so tests can run against a real database in Node. */
export interface SqlDatabase {
  exec(sql: string): Promise<void>;
  /** Returns the number of changed rows. */
  run(sql: string, params?: SqlValue[]): Promise<number>;
  all(sql: string, params?: SqlValue[]): Promise<unknown[]>;
  /** Commits if the task succeeds and rolls everything back if it throws. Not nestable. */
  transaction(task: () => Promise<void>): Promise<void>;
}
