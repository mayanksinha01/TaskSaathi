'use client';

import * as React from 'react';
import { Eraser, PanelLeft, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

import { ChatInput } from '@/components/assistant/chat-input';
import { ChatThread } from '@/components/assistant/chat-thread';
import { ConversationSidebar } from '@/components/assistant/conversation-sidebar';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useChat, useClearHistory } from '@/hooks/use-assistant';
import { useAssistantStore, useConversationStore } from '@/store/assistant-store';
import type { ActionCard } from '@/types/assistant';

export function AssistantView() {
  const { send, regenerate, stop } = useChat();
  const streamState = useAssistantStore((s) => s.streamState);
  const threadCount = useAssistantStore((s) => s.thread.length);
  const resetThread = useAssistantStore((s) => s.resetThread);
  const selectedId = useConversationStore((s) => s.selectedConversationId);
  const clearHistory = useClearHistory();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const onActionCta = (card: ActionCard) => {
    toast.success(`${card.cta ?? 'Done'} — added to your plan`);
  };

  const clearCurrent = () => {
    if (selectedId) clearHistory.mutate(selectedId);
    else resetThread();
  };

  return (
    <div className="flex h-[calc(100vh-7rem)] min-h-[520px] gap-4">
      {/* Desktop history sidebar */}
      <aside className="hidden w-64 shrink-0 overflow-hidden rounded-2xl border border-border/60 bg-card/40 backdrop-blur lg:block">
        <ConversationSidebar />
      </aside>

      {/* Chat column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border/60 bg-card/30 backdrop-blur">
        <header className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-3">
          <div className="flex items-center gap-2">
            {/* Mobile history drawer */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Conversation history"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground lg:hidden"
                >
                  <PanelLeft className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetTitle className="px-4 pt-4">Conversations</SheetTitle>
                <div className="h-[calc(100%-3rem)]">
                  <ConversationSidebar onSelectDone={() => setMobileOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>

            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h1 className="text-sm font-semibold leading-tight">Executive Assistant</h1>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online
              </p>
            </div>
          </div>

          {threadCount > 0 && (
            <button
              type="button"
              onClick={clearCurrent}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              <Eraser className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </header>

        <div className="flex-1 overflow-y-auto">
          <ChatThread onSend={send} onRegenerate={regenerate} onActionCta={onActionCta} />
        </div>

        <ChatInput onSend={send} onStop={stop} isStreaming={streamState === 'streaming'} />
      </div>
    </div>
  );
}
