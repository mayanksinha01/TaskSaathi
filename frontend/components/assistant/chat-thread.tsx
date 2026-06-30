'use client';

import * as React from 'react';
import { AlertCircle, RefreshCw, Sparkles } from 'lucide-react';

import { AssistantMessage } from '@/components/assistant/assistant-message';
import { STARTER_PROMPTS } from '@/components/assistant/action-prompts';
import { SuggestionList } from '@/components/assistant/suggestion-list';
import { Button } from '@/components/ui/button';
import { useAssistantStore } from '@/store/assistant-store';
import type { ActionCard } from '@/types/assistant';

interface ChatThreadProps {
  onSend: (text: string) => void;
  onRegenerate: () => void;
  onActionCta: (card: ActionCard) => void;
}

export function ChatThread({ onSend, onRegenerate, onActionCta }: ChatThreadProps) {
  const thread = useAssistantStore((s) => s.thread);
  const streamState = useAssistantStore((s) => s.streamState);
  const loadingState = useAssistantStore((s) => s.loadingState);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  const lastContent = thread[thread.length - 1]?.content;
  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread.length, lastContent, streamState]);

  // Empty state — welcome + proactive suggestions + starter prompts.
  if (thread.length === 0) {
    return (
      <div className="mx-auto flex h-full max-w-3xl flex-col justify-center px-4 py-8">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/20">
            <Sparkles className="h-7 w-7" />
          </span>
          <h2 className="text-xl font-semibold">How can I help you execute today?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            I can prioritize your day, build schedules, break down tasks, and plan your week.
          </p>
        </div>

        <SuggestionList onSelect={onSend} />

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onSend(p)}
              className="rounded-full border border-border/70 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground"
            >
              {p}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const lastId = thread[thread.length - 1]?.id;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6">
      {thread.map((message) => {
        const isLast = message.id === lastId;
        return (
          <AssistantMessage
            key={message.id}
            message={message}
            isStreaming={isLast && message.role === 'assistant' && streamState === 'streaming'}
            showActions={message.role === 'assistant' && !(isLast && streamState === 'streaming')}
            onRegenerate={isLast ? onRegenerate : undefined}
            onFollowup={onSend}
            onActionCta={onActionCta}
          />
        );
      })}

      {loadingState === 'error' && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" /> Something went wrong generating a response.
          </span>
          <Button size="sm" variant="outline" className="gap-1.5" onClick={onRegenerate}>
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </Button>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
