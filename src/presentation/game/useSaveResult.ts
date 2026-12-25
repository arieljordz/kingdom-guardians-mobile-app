import { useCallback, useState } from 'react';

import { saveLevelResult } from '@/application/progress';
import type { LevelResult } from '@/domain/progression';

export type SaveStatus = 'saving' | 'saved' | 'failed';

export interface FinishedLevel {
  readonly result: LevelResult;
  readonly saveStatus: SaveStatus;
}

/** Saves a level's result and keeps it, so the player can retry a failed save. */
export function useSaveResult() {
  const [finished, setFinished] = useState<FinishedLevel | null>(null);

  const save = useCallback((result: LevelResult) => {
    setFinished({ result, saveStatus: 'saving' });
    saveLevelResult(result).then(
      () => setFinished({ result, saveStatus: 'saved' }),
      (error: unknown) => {
        console.error('Could not save the level result', error);
        setFinished({ result, saveStatus: 'failed' });
      },
    );
  }, []);

  return { finished, save };
}
