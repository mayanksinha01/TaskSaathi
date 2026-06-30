import { create } from 'zustand';

import type { Task } from '@/types/domain';

/** Controls the global task create/edit dialog (opened from the FAB, the
 *  Tasks page, or a task's detail page). */
interface TaskUiState {
  composerOpen: boolean;
  editingTask: Task | null;
  openCreate: () => void;
  openEdit: (task: Task) => void;
  closeComposer: () => void;
}

export const useTaskUiStore = create<TaskUiState>((set) => ({
  composerOpen: false,
  editingTask: null,
  openCreate: () => set({ composerOpen: true, editingTask: null }),
  openEdit: (task) => set({ composerOpen: true, editingTask: task }),
  closeComposer: () => set({ composerOpen: false, editingTask: null }),
}));
