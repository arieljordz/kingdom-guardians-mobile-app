import { z } from 'zod';

import type { SqlDatabase } from '@/infrastructure/database/SqlDatabase';

const idRows = z.array(z.object({ id: z.string().min(1) }));

/** The game has one local player. */
export async function findPlayerId(database: SqlDatabase): Promise<string | undefined> {
  const rows = await database.all('SELECT id FROM player_profile ORDER BY rowid LIMIT 1');
  return idRows.parse(rows)[0]?.id;
}

export async function getPlayerId(database: SqlDatabase): Promise<string> {
  const playerId = await findPlayerId(database);
  if (!playerId) throw new Error('There is no player profile');
  return playerId;
}
