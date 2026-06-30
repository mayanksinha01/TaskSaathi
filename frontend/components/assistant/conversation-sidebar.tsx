'use client';

import { MessageSquare, Plus, Trash2 } from 'lucide-react';

import { conversationToThread, useClearHistory, useHistory } from '@/hooks/use-assistant';
import { Skeleton } from '@/components/ui/skeleton';
import { useAssistantStore, useConversationStore } from '@/store/assistant-store';
import type { Conversation } from '@/types/assistant';
import { cn } from '@/lib/utils';

export function ConversationSidebar({ onSelectDone }: { onSelectDone?: () => void }) {
  const { data, isLoading } = useHistory();
  const clearHistory = useClearHistory();
  const selectedId = useConversationStore((s) => s.selectedConversationId);
  const setSelected = useConversationStore((s) => s.setSelected);
  const startNew = useConversationStore((s) => s.startNew);
  const setThread = useAssistantStore((s) => s.setThread);
  const resetThread = useAssistantStore((s) => s.resetThread);

  const conversations = data?.conversations ?? [];

  const newChat = () => {
    startNew();
    resetThread();
    onSelectDone?.();
  };

  const select = (conversation: Conversation) => {
    setSelected(conversation.id);
    setThread(conversationToThread(conversation));
    onSelectDone?.();
  };

  const remove = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (id === selectedId) resetThread();
    clearHistory.mutate(id);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <button
          type="button"
          onClick={newChat}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-3 py-2.5 text-sm font-medium text-white shadow-md shadow-primary/20 transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> New chat
        </button>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-2">
        <p className="px-2 py-1 text-xs font-medium text-muted-foreground">Recent</p>

        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)
        ) : conversations.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-muted-foreground">
            No conversations yet. Start a new chat.
          </p>
        ) : (
          conversations.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => select(c)}
              className={cn(
                'group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors',
                c.id === selectedId ? 'bg-primary/10 text-primary' : 'hover:bg-muted/60',
              )}
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{c.title}</span>
                <span className="block text-[11px] text-muted-foreground">
                  {c.messages.length} message{c.messages.length === 1 ? '' : 's'}
                </span>
              </span>
              <span
                role="button"
                tabIndex={0}
                aria-label="Delete conversation"
                onClick={(e) => remove(e, c.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') remove(e as unknown as React.MouseEvent, c.id);
                }}
                className="text-muted-foreground opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100"
              >
                <Trash2 className="h-4 w-4" />
              </span>
            </button>
          ))
        )}
      </div>

      {conversations.length > 0 && (
        <div className="border-t border-border/60 p-2">
          <button
            type="button"
            onClick={() => clearHistory.mutate(undefined)}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear all conversations
          </button>
        </div>
      )}
    </div>
  );
}
