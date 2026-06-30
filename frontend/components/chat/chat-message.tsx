'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

import { currentUser } from '@/mock/user';
import type { ChatMessage as ChatMessageType } from '@/types/domain';
import { cn } from '@/lib/utils';

/** A single chat bubble (user right-aligned, assistant left-aligned). */
export function ChatMessage({ message }: { message: ChatMessageType }) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn('flex items-start gap-2.5', isUser && 'flex-row-reverse')}
    >
      <span
        className={cn(
          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold',
          isUser
            ? 'bg-secondary text-secondary-foreground'
            : 'bg-gradient-to-br from-primary to-accent text-white',
        )}
      >
        {isUser ? currentUser.initials : <Sparkles className="h-3.5 w-3.5" />}
      </span>
      <div
        className={cn(
          'max-w-[80%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
          isUser
            ? 'rounded-br-md bg-primary text-primary-foreground'
            : 'rounded-bl-md bg-muted/70 text-foreground',
        )}
      >
        {message.content}
      </div>
    </motion.div>
  );
}
