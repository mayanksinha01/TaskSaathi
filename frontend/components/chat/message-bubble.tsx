'use client';

import { formatDistanceToNow } from 'date-fns';
import { FileText, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ChatMessage } from '@/services/workspace-api';

const EMOJI_LIST = ['👍', '❤️', '😄', '🎉', '🚀', '👀'];

interface MessageBubbleProps {
  message: ChatMessage;
  onReact?: (messageId: string, emoji: string) => void;
  className?: string;
}

function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

function renderContent(content: string): React.ReactNode {
  // Highlight @mentions
  const parts = content.split(/(@\w+)/g);
  return parts.map((part, i) =>
    part.startsWith('@') ? (
      <span key={i} className="text-violet-600 dark:text-violet-400 font-medium">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function MessageBubble({ message, onReact, className }: MessageBubbleProps) {
  const hasReactions = message.reactions && Object.keys(message.reactions).length > 0;
  const reactionEntries = hasReactions
    ? Object.entries(message.reactions as Record<string, string[]>).filter(([, users]) => users.length > 0)
    : [];

  return (
    <div className={cn('group flex items-start gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 px-4 py-2 rounded-lg transition-colors', className)}>
      {/* Avatar */}
      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold mt-0.5">
        {getInitials(message.authorName)}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-1">
        {/* Header */}
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {message.authorName}
          </span>
          <span className="text-xs text-zinc-400">
            {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
          </span>
        </div>

        {/* Message text */}
        <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap break-words">
          {renderContent(message.content)}
        </p>

        {/* File attachment */}
        {message.fileUrl && (
          <a
            href={message.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-violet-600 dark:text-violet-400 hover:underline mt-1"
          >
            <FileText className="h-3.5 w-3.5" />
            Attachment
            <ExternalLink className="h-3 w-3" />
          </a>
        )}

        {/* Reactions */}
        {reactionEntries.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-1">
            {reactionEntries.map(([emoji, users]) => (
              <button
                key={emoji}
                onClick={() => onReact?.(message.id, emoji)}
                className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                title={users.join(', ')}
              >
                <span>{emoji}</span>
                <span className="text-zinc-500 dark:text-zinc-400">{users.length}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick react toolbar (visible on hover) */}
      {onReact && (
        <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5 mt-0.5">
          {EMOJI_LIST.slice(0, 3).map((emoji) => (
            <button
              key={emoji}
              onClick={() => onReact(message.id, emoji)}
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm transition-colors"
              title={emoji}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
