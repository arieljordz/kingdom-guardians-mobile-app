import { useCallback, useState } from 'react';

import type { EnemyLeak } from '@/application/GameSession';
import { saveBattleResult, type BattleResult } from '@/application/progress';
import type { EndlessResult } from '@/domain/endless';

export type SaveStatus = 'saving' | 'saved' | 'failed';

export interface FinishedLevel {
  readonly result: BattleResult;
  readonly leaks: readonly EnemyLeak[];
  readonly saveStatus: SaveStatus;
}

/** Saves how far an endless run is. A failure is only logged, because every later save includes it. */
export async function saveRunSoFar(run: EndlessResult): Promise<void> {
  try {
    await saveBattleResult(run);
  } catch (error) {
    console.error('Could not save the endless run', error);
  }
}

/** Saves a battle's result and keeps it, so the player can retry a failed save. */
export function useSaveResult() {
  const [finished, setFinished] = useState<FinishedLevel | null>(null);

  const save = useCallback((result: BattleResult, leaks: readonly EnemyLeak[]) => {
    setFinished({ result, leaks, saveStatus: 'saving' });
    saveBattleResult(result).then(
      () => setFinished({ result, leaks, saveStatus: 'saved' }),
      (error: unknown) => {
        console.error('Could not save the level result', error);
        setFinished({ result, leaks, saveStatus: 'failed' });
      },
    );
  }, []);

  const retrySave = () => {
    if (finished) save(finished.result, finished.leaks);
  };

  return { finished, save, retrySave };
}
