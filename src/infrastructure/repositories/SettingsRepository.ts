import { z } from 'zod';

import type { GameSettings } from '@/domain/settings';
import type { SqlDatabase } from '@/infrastructure/database/SqlDatabase';

import { getPlayerId } from './player';

const settingsRow = z.object({
  music_enabled: z.number(),
  music_volume: z.number(),
  sfx_enabled: z.number(),
  sfx_volume: z.number(),
  haptics_enabled: z.number(),
  reduced_effects: z.number(),
});

/** Reads and writes the local player's settings. The progress repository creates the row. */
export class SettingsRepository {
  constructor(private readonly database: SqlDatabase) {}

  async get(): Promise<GameSettings> {
    const rows = await this.database.all('SELECT * FROM player_settings WHERE player_id = ?', [
      await getPlayerId(this.database),
    ]);
    const row = settingsRow.parse(rows[0]);
    return {
      isMusicEnabled: row.music_enabled === 1,
      musicVolume: row.music_volume,
      isSfxEnabled: row.sfx_enabled === 1,
      sfxVolume: row.sfx_volume,
      isHapticsEnabled: row.haptics_enabled === 1,
      hasReducedEffects: row.reduced_effects === 1,
    };
  }

  async save(settings: GameSettings): Promise<void> {
    await this.database.transaction(async () => {
      const changed = await this.database.run(
        `UPDATE player_settings SET
           music_enabled = ?, music_volume = ?, sfx_enabled = ?, sfx_volume = ?,
           haptics_enabled = ?, reduced_effects = ?, updated_at = CURRENT_TIMESTAMP
         WHERE player_id = ?`,
        [
          Number(settings.isMusicEnabled),
          settings.musicVolume,
          Number(settings.isSfxEnabled),
          settings.sfxVolume,
          Number(settings.isHapticsEnabled),
          Number(settings.hasReducedEffects),
          await getPlayerId(this.database),
        ],
      );
      if (changed === 0) throw new Error('There are no saved settings to update');
    });
  }
}
