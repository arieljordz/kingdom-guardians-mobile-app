import { z } from 'zod';

import {
  getNextLevelId,
  getUnlockedLevelIds,
  type LevelProgress,
  type LevelResult,
} from '@/domain/progression';
import type { SqlDatabase } from '@/infrastructure/database/SqlDatabase';

const progressRows = z.array(
  z.object({
    level_id: z.string(),
    unlocked: z.number(),
    completed: z.number(),
    best_stars: z.number(),
    best_score: z.number(),
    best_lives_remaining: z.number(),
    attempts: z.number(),
  }),
);
const idRows = z.array(z.object({ id: z.string().min(1) }));

/** Reads and writes the local player's campaign progress. */
export class ProgressRepository {
  constructor(
    private readonly database: SqlDatabase,
    private readonly campaignOrder: readonly string[],
  ) {}

  /**
   * Creates the player on first run. Also opens levels that should be open already,
   * for example when an update adds a level after one the player has completed.
   */
  async initialize(): Promise<void> {
    await this.database.transaction(() => this.ensurePlayer());
  }

  async getAll(): Promise<LevelProgress[]> {
    const rows = progressRows.parse(
      await this.database.all(
        `SELECT level_id, unlocked, completed, best_stars, best_score, best_lives_remaining, attempts
         FROM level_progress WHERE player_id = ?`,
        [await this.getPlayerId()],
      ),
    );
    return rows.map((row) => ({
      levelId: row.level_id,
      isUnlocked: row.unlocked === 1,
      isCompleted: row.completed === 1,
      bestStars: row.best_stars,
      bestScore: row.best_score,
      bestLivesRemaining: row.best_lives_remaining,
      attempts: row.attempts,
    }));
  }

  /** Saves the attempt, and after a victory the best result and the next unlock, all or nothing. */
  async saveResult(result: LevelResult): Promise<void> {
    await this.database.transaction(async () => {
      const playerId = await this.getPlayerId();
      const changed =
        result.outcome === 'victory'
          ? await this.saveVictory(playerId, result)
          : await this.saveDefeat(playerId, result.levelId);
      if (changed === 0) throw new Error(`Level "${result.levelId}" is not unlocked`);

      const nextLevelId = getNextLevelId(this.campaignOrder, result.levelId);
      if (result.outcome === 'victory' && nextLevelId) await this.unlock(playerId, nextLevelId);
    });
  }

  /** Permanently deletes all local player data and starts over. */
  async reset(): Promise<void> {
    await this.database.transaction(async () => {
      await this.database.run('DELETE FROM player_profile');
      await this.ensurePlayer();
    });
  }

  private async getPlayerId(): Promise<string> {
    const playerId = await this.findPlayerId();
    if (!playerId) throw new Error('There is no player profile');
    return playerId;
  }

  private async findPlayerId(): Promise<string | undefined> {
    const rows = await this.database.all('SELECT id FROM player_profile ORDER BY rowid LIMIT 1');
    return idRows.parse(rows)[0]?.id;
  }

  private async ensurePlayer(): Promise<void> {
    if (!(await this.findPlayerId())) {
      await this.database.run(
        'INSERT INTO player_profile (id) VALUES (lower(hex(randomblob(16))))',
      );
    }
    const playerId = await this.getPlayerId();
    await this.database.run('INSERT OR IGNORE INTO player_settings (player_id) VALUES (?)', [
      playerId,
    ]);
    await this.database.run('INSERT OR IGNORE INTO player_statistics (player_id) VALUES (?)', [
      playerId,
    ]);

    const completed = (await this.getAll())
      .filter((progress) => progress.isCompleted)
      .map((progress) => progress.levelId);
    for (const levelId of getUnlockedLevelIds(this.campaignOrder, new Set(completed))) {
      await this.unlock(playerId, levelId);
    }
  }

  private async unlock(playerId: string, levelId: string): Promise<void> {
    await this.database.run(
      `INSERT INTO level_progress (player_id, level_id, unlocked) VALUES (?, ?, 1)
       ON CONFLICT(player_id, level_id) DO UPDATE SET
         unlocked = 1,
         updated_at = CURRENT_TIMESTAMP
       WHERE level_progress.unlocked = 0`,
      [playerId, levelId],
    );
  }

  private saveVictory(playerId: string, result: LevelResult): Promise<number> {
    return this.database.run(
      `UPDATE level_progress SET
         completed = 1,
         best_stars = MAX(best_stars, ?),
         best_score = MAX(best_score, ?),
         best_lives_remaining = MAX(best_lives_remaining, ?),
         attempts = attempts + 1,
         first_completed_at = COALESCE(first_completed_at, CURRENT_TIMESTAMP),
         last_played_at = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP
       WHERE player_id = ? AND level_id = ? AND unlocked = 1`,
      [result.stars, result.score, result.livesRemaining, playerId, result.levelId],
    );
  }

  private saveDefeat(playerId: string, levelId: string): Promise<number> {
    return this.database.run(
      `UPDATE level_progress SET
         attempts = attempts + 1,
         last_played_at = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP
       WHERE player_id = ? AND level_id = ? AND unlocked = 1`,
      [playerId, levelId],
    );
  }
}
