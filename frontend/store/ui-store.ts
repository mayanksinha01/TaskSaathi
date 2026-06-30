import { create } from 'zustand';

/**
 * Global UI state (Zustand) for the application shell:
 * desktop sidebar collapse, mobile nav drawer, the right-hand AI chat panel,
 * and the quick-capture menu.
 */
interface UiState {
  /** Desktop: collapse the sidebar to an icon rail. */
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  /** Mobile: sidebar drawer open state. */
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;

  /** Right-hand AI chat panel open state (desktop). */
  chatOpen: boolean;
  toggleChat: () => void;
  setChatOpen: (open: boolean) => void;

  /** Quick-capture floating menu. */
  quickCaptureOpen: boolean;
  setQuickCaptureOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  mobileNavOpen: false,
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),

  chatOpen: true,
  toggleChat: () => set((s) => ({ chatOpen: !s.chatOpen })),
  setChatOpen: (open) => set({ chatOpen: open }),

  quickCaptureOpen: false,
  setQuickCaptureOpen: (open) => set({ quickCaptureOpen: open }),
}));
