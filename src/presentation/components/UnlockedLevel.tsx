import type { ReactNode } from 'react';

import { findBattle, isEndlessMapUnlocked } from '@/content';
import type { BattleDefinition } from '@/content/schemas/endless';
import { useProgressStore } from '@/store/progressStore';

import { GameText } from './GameText';
import { NotFound } from './layout/NotFound';
import { Screen } from './layout/Screen';
import { FantasyPanel } from './panels/FantasyPanel';

interface UnlockedLevelProps {
  levelId: string;
  children: (level: BattleDefinition) => ReactNode;
}

/** Shows a level or an endless map only if it exists and is unlocked, however the player got here. */
export function UnlockedLevel({ levelId, children }: UnlockedLevelProps) {
  const level = findBattle(levelId);
  const isEndless = level?.endless !== undefined;
  const isUnlocked = useProgressStore(({ levels }) =>
    isEndless ? isEndlessMapUnlocked(levelId, levels) : levels.get(levelId)?.isUnlocked,
  );
  if (!level) return <NotFound what="Level" />;
  if (!isUnlocked) {
    return (
      <Screen title={level.name}>
        <FantasyPanel>
          <GameText>
            {isEndless
              ? 'This map is locked. Complete every level of its world first.'
              : 'This level is locked. Complete the level before it first.'}
          </GameText>
        </FantasyPanel>
      </Screen>
    );
  }
  return children(level);
}
