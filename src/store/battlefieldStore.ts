import { create } from 'zustand';

interface BattlefieldUiState {
  selectedPadId: string | null;
  selectPad: (padId: string | null) => void;
}

/** UI selection only. Simulation state belongs to the engine. */
export const useBattlefieldStore = create<BattlefieldUiState>((set) => ({
  selectedPadId: null,
  selectPad: (padId) => set({ selectedPadId: padId }),
}));
