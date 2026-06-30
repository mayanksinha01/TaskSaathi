import { create } from 'zustand';

import type { ActionCard, ThreadMessage } from '@/types/assistant';

export type StreamState = 'idle' | 'streaming';
export type LoadingState = 'idle' | 'loading' | 'error';

/** Conversation selection (which thread is active in the sidebar). */
interface ConversationState {
  selectedConversationId: string | null;
  setSelected: (id: string | null) => void;
  startNew: () => void;
}

export const useConversationStore = create<ConversationState>((set) => ({
  selectedConversationId: null,
  setSelected: (id) => set({ selectedConversationId: id }),
  startNew: () => set({ selectedConversationId: null }),
}));

/** Live thread + streaming/loading state for the assistant. */
interface AssistantState {
  thread: ThreadMessage[];
  streamState: StreamState;
  loadingState: LoadingState;

  setThread: (messages: ThreadMessage[]) => void;
  addMessage: (message: ThreadMessage) => void;
  patchMessage: (id: string, patch: Partial<ThreadMessage>) => void;
  appendDelta: (id: string, delta: string) => void;
  finalizeMessage: (id: string, content: string, actions: ActionCard[], followups: string[]) => void;
  removeMessage: (id: string) => void;
  resetThread: () => void;

  setStreamState: (s: StreamState) => void;
  setLoadingState: (s: LoadingState) => void;
}

export const useAssistantStore = create<AssistantState>((set) => ({
  thread: [],
  streamState: 'idle',
  loadingState: 'idle',

  setThread: (messages) => set({ thread: messages }),
  addMessage: (message) => set((s) => ({ thread: [...s.thread, message] })),
  patchMessage: (id, patch) =>
    set((s) => ({ thread: s.thread.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),
  appendDelta: (id, delta) =>
    set((s) => ({
      thread: s.thread.map((m) =>
        m.id === id ? { ...m, content: m.content + delta, pending: false } : m,
      ),
    })),
  finalizeMessage: (id, content, actions, followups) =>
    set((s) => ({
      thread: s.thread.map((m) =>
        m.id === id ? { ...m, content, actions, followups, pending: false } : m,
      ),
    })),
  removeMessage: (id) => set((s) => ({ thread: s.thread.filter((m) => m.id !== id) })),
  resetThread: () => set({ thread: [] }),

  setStreamState: (s) => set({ streamState: s }),
  setLoadingState: (s) => set({ loadingState: s }),
}));
