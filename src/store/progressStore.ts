import { create } from 'zustand';

import type { LevelProgress } from '@/domain/progression';

interface ProgressState {
  /** A copy of the saved progress for the UI. SQLite is the source of truth. */
  levels: ReadonlyMap<string, LevelProgress>;
  setLevels: (levels: readonly LevelProgress[]) => void;
}

export const useProgressStore = create<ProgressState>((set) => ({
  levels: new Map(),
  setLevels: (levels) => set({ levels: new Map(levels.map((level) => [level.levelId, level])) }),
}));
