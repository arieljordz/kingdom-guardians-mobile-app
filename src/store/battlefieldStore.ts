import { create } from 'zustand';

export type Selection =
  { readonly type: 'pad'; readonly padId: string } | { readonly type: 'hero' };

interface BattlefieldUiState {
  selection: Selection | null;
  select: (selection: Selection | null) => void;
}

/** UI selection only. Simulation state belongs to the engine. */
export const useBattlefieldStore = create<BattlefieldUiState>((set) => ({
  selection: null,
  select: (selection) => set({ selection }),
}));
