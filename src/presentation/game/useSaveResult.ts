import { useCallback, useState } from 'react';

import type { EnemyLeak } from '@/application/GameSession';
import { saveLevelResult } from '@/application/progress';
import type { LevelResult } from '@/domain/progression';

export type SaveStatus = 'saving' | 'saved' | 'failed';

export interface FinishedLevel {
  readonly result: LevelResult;
  readonly leaks: readonly EnemyLeak[];
  readonly saveStatus: SaveStatus;
}

/** Saves a level's result and keeps it, so the player can retry a failed save. */
export function useSaveResult() {
  const [finished, setFinished] = useState<FinishedLevel | null>(null);

  const save = useCallback((result: LevelResult, leaks: readonly EnemyLeak[]) => {
    setFinished({ result, leaks, saveStatus: 'saving' });
    saveLevelResult(result).then(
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
