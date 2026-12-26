import { create } from 'zustand';

import type { EndlessRecord } from '@/domain/endless';
import type { LevelProgress } from '@/domain/progression';

interface ProgressState {
  /** A copy of the saved progress for the UI. SQLite is the source of truth. */
  levels: ReadonlyMap<string, LevelProgress>;
  /** The best run of each endless map that has one, by map ID. */
  endlessRecords: ReadonlyMap<string, EndlessRecord>;
  setLevels: (levels: readonly LevelProgress[]) => void;
  setEndlessRecords: (records: readonly EndlessRecord[]) => void;
}

export const useProgressStore = create<ProgressState>((set) => ({
  levels: new Map(),
  endlessRecords: new Map(),
  setLevels: (levels) => set({ levels: new Map(levels.map((level) => [level.levelId, level])) }),
  setEndlessRecords: (records) =>
    set({ endlessRecords: new Map(records.map((record) => [record.mapId, record])) }),
}));
