import type { ReactNode } from 'react';

import { findLevel } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import { useProgressStore } from '@/store/progressStore';

import { GameText } from './GameText';
import { NotFound } from './layout/NotFound';
import { Screen } from './layout/Screen';
import { FantasyPanel } from './panels/FantasyPanel';

interface UnlockedLevelProps {
  levelId: string;
  children: (level: LevelDefinition) => ReactNode;
}

/** Shows a level only if it exists and is unlocked, however the player got here. */
export function UnlockedLevel({ levelId, children }: UnlockedLevelProps) {
  const isUnlocked = useProgressStore((state) => state.levels.get(levelId)?.isUnlocked ?? false);
  const level = findLevel(levelId);
  if (!level) return <NotFound what="Level" />;
  if (!isUnlocked) {
    return (
      <Screen title={level.name}>
        <FantasyPanel>
          <GameText>This level is locked. Complete the level before it first.</GameText>
        </FantasyPanel>
      </Screen>
    );
  }
  return children(level);
}
