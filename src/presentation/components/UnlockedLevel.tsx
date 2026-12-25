import type { ReactNode } from 'react';

import { findLevel } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import { useProgressStore } from '@/store/progressStore';

import { BodyText } from './BodyText';
import { NotFound } from './NotFound';
import { Screen } from './Screen';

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
        <BodyText>This level is locked. Complete the level before it first.</BodyText>
      </Screen>
    );
  }
  return children(level);
}
