'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { assistantApi, streamChat } from '@/services/assistant-api';
import { useAssistantStore, useConversationStore } from '@/store/assistant-store';
import type { ActionType, Conversation, ThreadMessage } from '@/types/assistant';

export const assistantKeys = {
  history: ['assistant', 'history'] as const,
  suggestions: ['assistant', 'suggestions'] as const,
};

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `tmp_${Math.random().toString(36).slice(2)}`;

// ---- Queries ----
export function useHistory() {
  return useQuery({ queryKey: assistantKeys.history, queryFn: assistantApi.getHistory });
}

export function useSuggestions() {
  return useQuery({ queryKey: assistantKeys.suggestions, queryFn: assistantApi.getSuggestions });
}

// ---- Mutations ----
export function useClearHistory() {
  const qc = useQueryClient();
  const resetThread = useAssistantStore((s) => s.resetThread);
  const startNew = useConversationStore((s) => s.startNew);
  return useMutation({
    mutationFn: (conversationId?: string) => assistantApi.clearHistory(conversationId),
    onSuccess: () => {
      resetThread();
      startNew();
      qc.invalidateQueries({ queryKey: assistantKeys.history });
      toast.success('Conversation cleared');
    },
    onError: () => toast.error('Could not clear the conversation'),
  });
}

export function useRunAction() {
  return useMutation({
    mutationFn: ({ actionType, prompt }: { actionType: ActionType; prompt?: string }) =>
      assistantApi.runAction(actionType, prompt),
    onError: () => toast.error('Could not run that action'),
  });
}

/** Map a stored conversation into renderable thread messages. */
export function conversationToThread(conversation: Conversation): ThreadMessage[] {
  return conversation.messages.map((m) => ({
    id: m.id,
    role: m.role,
    content: m.content,
    actions: m.contextMetadata?.actions ?? [],
    followups: m.contextMetadata?.followups ?? [],
  }));
}

/** Orchestrates streaming chat: optimistic thread updates + abort + errors. */
export function useChat() {
  const qc = useQueryClient();
  const abortRef = React.useRef<AbortController | null>(null);

  const send = React.useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const store = useAssistantStore.getState();
      const assistantId = newId();
      store.addMessage({ id: newId(), role: 'user', content: trimmed });
      store.addMessage({ id: assistantId, role: 'assistant', content: '', pending: true });
      store.setLoadingState('loading');
      store.setStreamState('streaming');

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamChat(
          { message: trimmed, conversationId: useConversationStore.getState().selectedConversationId },
          {
            signal: controller.signal,
            onChunk: (delta) => {
              const s = useAssistantStore.getState();
              s.setLoadingState('idle');
              s.appendDelta(assistantId, delta);
            },
            onFinal: (event) => {
              const s = useAssistantStore.getState();
              s.finalizeMessage(
                assistantId,
                event.reply.message.content,
                event.reply.actions,
                event.reply.followups,
              );
              useConversationStore.getState().setSelected(event.reply.conversationId);
              qc.invalidateQueries({ queryKey: assistantKeys.history });
            },
          },
        );
        useAssistantStore.getState().setStreamState('idle');
        useAssistantStore.getState().setLoadingState('idle');
      } catch (error) {
        const s = useAssistantStore.getState();
        s.setStreamState('idle');
        const current = s.thread.find((m) => m.id === assistantId);
        if (!current || !current.content) s.removeMessage(assistantId);
        if (controller.signal.aborted) {
          s.setLoadingState('idle');
        } else {
          s.setLoadingState('error');
          toast.error('The assistant is unavailable. Make sure the backend is running.');
        }
      } finally {
        abortRef.current = null;
      }
    },
    [qc],
  );

  const regenerate = React.useCallback(() => {
    const thread = useAssistantStore.getState().thread;
    const lastUser = [...thread].reverse().find((m) => m.role === 'user');
    if (lastUser) void send(lastUser.content);
  }, [send]);

  const stop = React.useCallback(() => {
    abortRef.current?.abort();
    useAssistantStore.getState().setStreamState('idle');
  }, []);

  return { send, regenerate, stop };
}
