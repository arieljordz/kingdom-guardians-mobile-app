import { z } from 'zod';

import type { EndlessRecord, EndlessResult } from '@/domain/endless';
import type { SqlDatabase } from '@/infrastructure/database/SqlDatabase';

import { getPlayerId } from './player';

const recordRows = z.array(
  z.object({ map_id: z.string(), best_waves: z.number(), best_score: z.number() }),
);

/** Reads and writes the local player's best endless runs. `ProgressRepository.reset` deletes them. */
export class EndlessRepository {
  constructor(private readonly database: SqlDatabase) {}

  async getAll(): Promise<EndlessRecord[]> {
    const rows = recordRows.parse(
      await this.database.all(
        'SELECT map_id, best_waves, best_score FROM endless_records WHERE player_id = ?',
        [await getPlayerId(this.database)],
      ),
    );
    return rows.map((row) => ({
      mapId: row.map_id,
      bestWaves: row.best_waves,
      bestScore: row.best_score,
    }));
  }

  /** Keeps the better run, by the same rule as `isNewRecord`. Saving a run twice changes nothing. */
  async save({ mapId, wavesCompleted, score }: EndlessResult): Promise<void> {
    if (wavesCompleted === 0) return;
    await this.database.run(
      `INSERT INTO endless_records (player_id, map_id, best_waves, best_score) VALUES (?, ?, ?, ?)
       ON CONFLICT(player_id, map_id) DO UPDATE SET
         best_waves = excluded.best_waves,
         best_score = excluded.best_score,
         updated_at = CURRENT_TIMESTAMP
       WHERE excluded.best_waves > endless_records.best_waves
         OR (excluded.best_waves = endless_records.best_waves
           AND excluded.best_score > endless_records.best_score)`,
      [await getPlayerId(this.database), mapId, wavesCompleted, score],
    );
  }
}
