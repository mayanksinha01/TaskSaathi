import { create } from 'zustand';

import { shiftKey, todayKey } from '@/lib/planner-utils';

export type PlannerView = 'daily' | 'weekly';
export type PlanMode = 'manual' | 'auto';

interface PlannerState {
  view: PlannerView;
  /** 'manual' = drag-arranged tasks; 'auto' = AI-generated schedule. */
  planMode: PlanMode;
  /** Active day (YYYY-MM-DD). Empty until initialised on the client. */
  selectedDate: string;
  setView: (view: PlannerView) => void;
  setPlanMode: (mode: PlanMode) => void;
  setSelectedDate: (key: string) => void;
  ensureToday: () => void;
  goPrev: () => void;
  goNext: () => void;
  goToday: () => void;
}

export const usePlannerStore = create<PlannerState>((set, get) => ({
  view: 'daily',
  planMode: 'manual',
  selectedDate: '',
  setView: (view) => set({ view }),
  setPlanMode: (mode) => set({ planMode: mode }),
  setSelectedDate: (key) => set({ selectedDate: key }),
  // Initialised on mount to avoid SSR/client date hydration mismatches.
  ensureToday: () => {
    if (!get().selectedDate) set({ selectedDate: todayKey() });
  },
  goPrev: () => {
    const { selectedDate, view } = get();
    set({ selectedDate: shiftKey(selectedDate || todayKey(), view === 'weekly' ? -7 : -1) });
  },
  goNext: () => {
    const { selectedDate, view } = get();
    set({ selectedDate: shiftKey(selectedDate || todayKey(), view === 'weekly' ? 7 : 1) });
  },
  goToday: () => set({ selectedDate: todayKey() }),
}));
