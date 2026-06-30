'use client';

import * as React from 'react';
import { AnimatePresence } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';

import { ChatMessage } from '@/components/chat/chat-message';
import { SuggestedPrompts } from '@/components/chat/suggested-prompts';
import { TypingIndicator } from '@/components/chat/typing-indicator';
import { initialMessages, mockResponses } from '@/mock/chat';
import type { ChatMessage as ChatMessageType } from '@/types/domain';

let idCounter = 0;
const nextId = () => `local_${++idCounter}`;

/** ChatGPT-style assistant panel with a faked streaming response. */
export function AiChatPanel() {
  const [messages, setMessages] = React.useState<ChatMessageType[]>(initialMessages);
  const [input, setInput] = React.useState('');
  const [isTyping, setIsTyping] = React.useState(false);
  const [streaming, setStreaming] = React.useState('');
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const responseIndex = React.useRef(0);

  // Keep the conversation scrolled to the newest content.
  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping, streaming]);

  const send = React.useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setMessages((prev) => [...prev, { id: nextId(), role: 'user', content: trimmed }]);
    setInput('');
    setIsTyping(true);

    const reply = mockResponses[responseIndex.current % mockResponses.length] ?? 'Got it.';
    responseIndex.current += 1;

    // Simulate "thinking", then stream the reply word-by-word.
    const thinkTimer = setTimeout(() => {
      setIsTyping(false);
      const words = reply.split(' ');
      let i = 0;
      const streamTimer = setInterval(() => {
        i += 1;
        setStreaming(words.slice(0, i).join(' '));
        if (i >= words.length) {
          clearInterval(streamTimer);
          setStreaming('');
          setMessages((prev) => [...prev, { id: nextId(), role: 'assistant', content: reply }]);
        }
      }, 40);
    }, 700);

    return () => clearTimeout(thinkTimer);
  }, []);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-white">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold leading-tight">AI Assistant</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online
          </p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.map((m) => (
          <ChatMessage key={m.id} message={m} />
        ))}
        {streaming && (
          <ChatMessage message={{ id: 'streaming', role: 'assistant', content: `${streaming}▍` }} />
        )}
        <AnimatePresence>{isTyping && <TypingIndicator />}</AnimatePresence>
      </div>

      {/* Composer */}
      <div className="space-y-3 border-t border-border/70 p-4">
        {messages.length <= 3 && <SuggestedPrompts onSelect={send} />}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder="Message TaskSaathi…"
            aria-label="Message the AI assistant"
            className="max-h-32 min-h-[42px] flex-1 resize-none rounded-xl border border-border/70 bg-muted/40 px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary/40 focus:ring-1 focus:ring-ring"
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={!input.trim()}
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-accent text-white shadow-md shadow-primary/20 transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
