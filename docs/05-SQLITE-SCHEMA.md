# SQLite Database Schema
## Kingdom Guardians

### 1. Persistence strategy

Static game content (worlds, levels, waves, towers, enemies, heroes and maps) should live in version-controlled content files for MVP. SQLite stores player-specific durable data. This avoids duplicating authored balance data in the database and simplifies content updates.

### 2. Entity relationship overview

```text
player_profile 1──1 player_settings
player_profile 1──* level_progress
player_profile 1──* endless_records
world_content   1──* level_content (static files; not required as DB tables)
level_content   1──* level_progress (by stable level_id)
```

### 3. Schema

Run `PRAGMA foreign_keys = ON` each time the connection opens, before migrations. SQLite ignores this setting inside a transaction, so it must not be part of a migration.

```sql
CREATE TABLE IF NOT EXISTS player_profile (
  id TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL DEFAULT 'Guardian',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS player_settings (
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

CREATE TABLE IF NOT EXISTS level_progress (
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

CREATE TABLE IF NOT EXISTS player_statistics (
  player_id TEXT PRIMARY KEY NOT NULL,
  total_levels_completed INTEGER NOT NULL DEFAULT 0,
  total_enemies_defeated INTEGER NOT NULL DEFAULT 0,
  total_gold_earned INTEGER NOT NULL DEFAULT 0,
  total_play_time_seconds INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (player_id) REFERENCES player_profile(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY NOT NULL,
  applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_level_progress_level
  ON level_progress(level_id);

CREATE INDEX IF NOT EXISTS idx_level_progress_unlocked
  ON level_progress(player_id, unlocked);
```

Migration 2 adds the best run of each endless map. A map has no row until a run completes a wave. Whether a map is open is not stored, because it follows from the completed levels of its world.

```sql
CREATE TABLE endless_records (
  player_id TEXT NOT NULL,
  map_id TEXT NOT NULL,
  best_waves INTEGER NOT NULL CHECK (best_waves > 0),
  best_score INTEGER NOT NULL CHECK (best_score >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (player_id, map_id),
  FOREIGN KEY (player_id) REFERENCES player_profile(id) ON DELETE CASCADE
);
```

A run replaces the record if it has more waves, or as many waves and a higher score. It is saved after every completed wave and again when it ends, which is safe to repeat.

### 4. Seed and first-run behavior

1. Apply migrations in ascending version order.
2. Create one local player profile with a random 128-bit ID.
3. Insert default settings and an empty statistics row.
4. Insert initial progress for the first playable level (`unlocked = 1`). On every start, also unlock any level whose predecessor is already completed, so levels added in an update open correctly.
5. Do not seed every static level definition into SQLite; read content from bundled data.

### 5. Saving a result

Perform result updates in a transaction. Every finished level counts as one attempt, whether won or lost. A result for a locked or unknown level is rejected.

`player_statistics` exists but nothing writes to it yet.

**Victory.** Preserve the best result:

```sql
UPDATE level_progress SET
  completed = 1,
  best_stars = MAX(best_stars, ?),
  best_score = MAX(best_score, ?),
  best_lives_remaining = MAX(best_lives_remaining, ?),
  attempts = attempts + 1,
  first_completed_at = COALESCE(first_completed_at, CURRENT_TIMESTAMP),
  last_played_at = CURRENT_TIMESTAMP,
  updated_at = CURRENT_TIMESTAMP
WHERE player_id = ? AND level_id = ? AND unlocked = 1;
```

**Defeat.** Record the attempt without changing completion or best results:

```sql
UPDATE level_progress SET
  attempts = attempts + 1,
  last_played_at = CURRENT_TIMESTAMP,
  updated_at = CURRENT_TIMESTAMP
WHERE player_id = ? AND level_id = ? AND unlocked = 1;
```

A playable level always has a row, because unlocking creates it. Treat zero updated rows as an error.

Note: `best_lives_remaining` and `best_score` are independent maxima in this simple schema. If the game needs a single coherent “best run” record, store `best_run_id` or a serialized result record and compare runs using a defined ranking rule instead of independently maximizing fields.

### 6. Unlocking progression

After successful completion:
- Resolve the next level IDs from bundled campaign content.
- Insert/update corresponding `level_progress` rows with `unlocked = 1`.
- Perform result and unlock writes in one transaction.
- Never trust a UI-only unlock flag.

### 7. Migration policy

- Never edit an already released migration.
- Add a new migration for every schema change.
- Migrations must be idempotent where practical and transactionally applied.
- Test migration from the oldest supported released schema.
- Back up/export only if a future migration is destructive; MVP schema should avoid destructive changes.

### 8. Data reset

Provide an explicit reset flow with confirmation. Delete progress, endless records and statistics transactionally and re-run first-run initialization. Settings are kept, so a player who muted the game stays muted. Clearly warn that offline-only progress cannot be recovered after deletion.
