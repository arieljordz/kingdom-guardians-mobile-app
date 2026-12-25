import { create } from 'zustand';

export type Selection =
  /** A build pad, or the tower standing on it. */
  | { readonly type: 'pad'; readonly padId: string }
  /** A tower chosen from the build bar that still needs a pad. */
  | { readonly type: 'tower'; readonly towerDefinitionId: string }
  | { readonly type: 'hero' };

/** A short message about something that just happened. */
export interface Notice {
  readonly tone: 'info' | 'success' | 'danger';
  readonly title: string;
  readonly detail?: string;
  /** A less important notice never replaces a more important one. */
  readonly priority: number;
}

interface BattlefieldUiState {
  selection: Selection | null;
  notice: { readonly id: number; readonly content: Notice } | null;
  select: (selection: Selection | null) => void;
  showNotice: (notice: Notice) => void;
  /** Ignored if a newer notice has taken its place. */
  dismissNotice: (id: number) => void;
  reset: () => void;
}

let nextNoticeId = 1;

/** UI state only. Simulation state belongs to the engine. */
export const useBattlefieldStore = create<BattlefieldUiState>((set) => ({
  selection: null,
  notice: null,
  select: (selection) => set({ selection }),
  showNotice: (content) =>
    set(({ notice }) =>
      notice && notice.content.priority > content.priority
        ? {}
        : { notice: { id: nextNoticeId++, content } },
    ),
  dismissNotice: (id) => set(({ notice }) => (notice?.id === id ? { notice: null } : {})),
  reset: () => set({ selection: null, notice: null }),
}));
