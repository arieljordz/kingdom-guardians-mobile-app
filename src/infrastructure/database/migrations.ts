import { z } from 'zod';

import type { SqlDatabase } from './SqlDatabase';

export interface Migration {
  readonly version: number;
  readonly sql: string;
}

/** Never edit a migration that may have shipped. Add a new one instead. */
export const migrations: readonly Migration[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE player_profile (
        id TEXT PRIMARY KEY NOT NULL,
        display_name TEXT NOT NULL DEFAULT 'Guardian',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE player_settings (
        player_id TEXT PRIMARY KEY NOT NULL,
        music_enabled INTEGER NOT NULL DEFAULT 1 CHECK (music_enabled IN (0, 1)),
        music_volume REAL NOT NULL DEFAULT 0.70 CHECK (music_volume >= 0 AND music_volume <= 1),
        sfx_enabled INTEGER NOT NULL DEFAULT 1 CHECK (sfx_enabled IN (0, 1)),
        sfx_volume REAL NOT NULL DEFAULT 0.85 CHECK (sfx_volume >= 0 AND sfx_volume <= 1),
        haptics_enabled INTEGER NOT NULL DEFAULT 1 CHECK (haptics_enabled IN (0, 1)),
        reduced_effects INTEGER NOT NULL DEFAULT 0 CHECK (reduced_effects IN (0, 1)),
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (player_id) REFERENCES player_profile(id) ON DELETE CASCADE
      );

      CREATE TABLE level_progress (
        player_id TEXT NOT NULL,
        level_id TEXT NOT NULL,
        unlocked INTEGER NOT NULL DEFAULT 0 CHECK (unlocked IN (0, 1)),
        completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
        best_stars INTEGER NOT NULL DEFAULT 0 CHECK (best_stars BETWEEN 0 AND 3),
        best_score INTEGER NOT NULL DEFAULT 0 CHECK (best_score >= 0),
        best_lives_remaining INTEGER NOT NULL DEFAULT 0 CHECK (best_lives_remaining >= 0),
        attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
        first_completed_at TEXT,
        last_played_at TEXT,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (player_id, level_id),
        FOREIGN KEY (player_id) REFERENCES player_profile(id) ON DELETE CASCADE
      );

      CREATE TABLE player_statistics (
        player_id TEXT PRIMARY KEY NOT NULL,
        total_levels_completed INTEGER NOT NULL DEFAULT 0,
        total_enemies_defeated INTEGER NOT NULL DEFAULT 0,
        total_gold_earned INTEGER NOT NULL DEFAULT 0,
        total_play_time_seconds INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (player_id) REFERENCES player_profile(id) ON DELETE CASCADE
      );

      CREATE INDEX idx_level_progress_level ON level_progress(level_id);
      CREATE INDEX idx_level_progress_unlocked ON level_progress(player_id, unlocked);
    `,
  },
  {
    version: 2,
    sql: `
      CREATE TABLE endless_records (
        player_id TEXT NOT NULL,
        map_id TEXT NOT NULL,
        best_waves INTEGER NOT NULL CHECK (best_waves > 0),
        best_score INTEGER NOT NULL CHECK (best_score >= 0),
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (player_id, map_id),
        FOREIGN KEY (player_id) REFERENCES player_profile(id) ON DELETE CASCADE
      );
    `,
  },
];

const versionRows = z.array(z.object({ version: z.number().int() }));

/** Applies missing migrations in order, each in its own transaction. */
export async function runMigrations(
  database: SqlDatabase,
  available: readonly Migration[] = migrations,
): Promise<void> {
  await database.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY NOT NULL,
      applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  const applied = new Set(
    versionRows
      .parse(await database.all('SELECT version FROM schema_migrations'))
      .map((row) => row.version),
  );
  const known = new Set(available.map((migration) => migration.version));
  if ([...applied].some((version) => !known.has(version))) {
    throw new Error('The save data was created by a newer version of the game');
  }

  for (const migration of [...available].sort((a, b) => a.version - b.version)) {
    if (applied.has(migration.version)) continue;
    await database.transaction(async () => {
      await database.exec(migration.sql);
      await database.run('INSERT INTO schema_migrations (version) VALUES (?)', [migration.version]);
    });
  }
}
