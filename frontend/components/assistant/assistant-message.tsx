'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, RefreshCw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

import { ActionCard } from '@/components/assistant/action-card';
import { Markdown } from '@/components/assistant/markdown';
import { TypingIndicator } from '@/components/chat/typing-indicator';
import { currentUser } from '@/mock/user';
import type { ActionCard as ActionCardType, ThreadMessage } from '@/types/assistant';

interface AssistantMessageProps {
  message: ThreadMessage;
  isStreaming?: boolean;
  showActions?: boolean;
  onRegenerate?: () => void;
  onFollowup?: (text: string) => void;
  onActionCta?: (card: ActionCardType) => void;
}

export function AssistantMessage({
  message,
  isStreaming,
  showActions,
  onRegenerate,
  onFollowup,
  onActionCta,
}: AssistantMessageProps) {
  const [copied, setCopied] = React.useState(false);
  const isUser = message.role === 'user';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error('Copy failed');
    }
  };

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-end gap-2.5"
      >
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground">
          {message.content}
        </div>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold text-secondary-foreground">
          {currentUser.initials}
        </span>
      </motion.div>
    );
  }

  const showTyping = message.pending && !message.content;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white">
        <Sparkles className="h-3.5 w-3.5" />
      </span>

      <div className="min-w-0 flex-1 space-y-3">
        <div className="rounded-2xl rounded-bl-md bg-muted/60 px-4 py-3">
          {showTyping ? (
            <TypingIndicator />
          ) : (
            <>
              <Markdown content={message.content} />
              {isStreaming && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-primary align-middle" />}
            </>
          )}
        </div>

        {/* Action cards */}
        {message.actions && message.actions.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {message.actions.map((card, i) => (
              <ActionCard key={`${card.type}-${i}`} card={card} onCta={onActionCta} />
            ))}
          </div>
        )}

        {/* Follow-up chips */}
        {message.followups && message.followups.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {message.followups.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onFollowup?.(f)}
                className="rounded-full border border-border/70 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground"
              >
                {f}
              </button>
            ))}
          </div>
        )}

        {/* Message actions */}
        {showActions && !showTyping && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={copy}
              aria-label="Copy message"
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              Copy
            </button>
            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                aria-label="Regenerate response"
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Regenerate
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
