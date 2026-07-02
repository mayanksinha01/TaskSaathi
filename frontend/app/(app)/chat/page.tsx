'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Loader2, Hash, Wifi, WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ChannelSidebar } from '@/components/chat/channel-sidebar';
import { MessageBubble } from '@/components/chat/message-bubble';
import { useChannels, useMessages, usePostMessage, useCreateChannel, useReactToMessage } from '@/hooks/use-chat';
import { useWorkspaces } from '@/hooks/use-workspace';
import { useWebSocket } from '@/hooks/use-websocket';
import { useQueryClient } from '@tanstack/react-query';
import { chatKeys } from '@/hooks/use-chat';
import type { ChatChannel } from '@/services/workspace-api';

export default function ChatPage() {
  const { data: workspaces = [] } = useWorkspaces();
  const currentWs = workspaces[0] ?? null;
  const workspaceId = currentWs?.id ?? '';

  const { data: channels = [], isLoading: channelsLoading } = useChannels(workspaceId);
  const [activeChannel, setActiveChannel] = useState<ChatChannel | null>(null);
  const activeChannelId = activeChannel?.id ?? channels[0]?.id ?? '';

  const { data: messages = [], isLoading: messagesLoading } = useMessages(activeChannelId);
  const postMutation = usePostMessage(activeChannelId);
  const reactMutation = useReactToMessage();
  const createChannelMutation = useCreateChannel(workspaceId);

  const [draft, setDraft] = useState('');
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const qc = useQueryClient();

  // Set default channel
  useEffect(() => {
    if (!activeChannel && channels.length > 0) {
      const first = channels[0];
      if (first) setActiveChannel(first);
    }
  }, [channels]); // eslint-disable-line react-hooks/exhaustive-deps

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // WebSocket for real-time updates
  const { status: wsStatus } = useWebSocket({
    workspaceId,
    enabled: !!workspaceId,
    onEvent: useCallback((event: { type: string; data: unknown }) => {
      if (event.type === 'message.created') {
        qc.invalidateQueries({ queryKey: chatKeys.messages(activeChannelId) });
      }
      if (event.type === 'typing') {
        const data = event.data as { name: string; channelId: string };
        if (data.channelId === activeChannelId) {
          setTypingUser(data.name);
          setTimeout(() => setTypingUser(null), 3000);
        }
      }
    }, [activeChannelId, qc]),
  });

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draft.trim() || !activeChannelId) return;
    await postMutation.mutateAsync({
      content: draft.trim(),
      authorName: 'You',
      workspaceId,
    });
    setDraft('');
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReact = (messageId: string, emoji: string) => {
    reactMutation.mutate({ messageId, emoji, userName: 'You' });
  };

  const handleCreateChannel = async (name: string, description?: string) => {
    await createChannelMutation.mutateAsync({ name, description, creatorName: 'You' });
  };

  if (!workspaceId) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-center space-y-3 flex-col">
        <Hash className="h-10 w-10 text-zinc-300" />
        <p className="text-zinc-400 text-sm">Create a workspace first to use Team Chat.</p>
        <Button asChild variant="outline" size="sm">
          <a href="/workspace">Go to Workspace</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Channel sidebar */}
      <ChannelSidebar
        channels={channels}
        activeChannelId={activeChannelId}
        onSelect={setActiveChannel}
        onCreateChannel={handleCreateChannel}
        isLoading={channelsLoading}
      />

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Channel header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Hash className="h-4 w-4 text-zinc-400" />
            <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-100">
              {activeChannel?.name ?? 'Select a channel'}
            </span>
            {activeChannel?.description && (
              <>
                <span className="text-zinc-300 dark:text-zinc-700">·</span>
                <span className="text-xs text-zinc-400 truncate max-w-xs">{activeChannel.description}</span>
              </>
            )}
          </div>
          {/* WS status indicator */}
          <div className="flex items-center gap-1.5 text-xs">
            {wsStatus === 'open' ? (
              <Wifi className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span className="text-zinc-400 hidden sm:inline">
              {wsStatus === 'open' ? 'Live' : 'Polling'}
            </span>
          </div>
        </div>

        {/* Messages list */}
        <div className="flex-1 overflow-y-auto py-2">
          {messagesLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
            </div>
          ) : !activeChannelId ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-2 text-zinc-400 py-16">
              <Hash className="h-12 w-12 opacity-30" />
              <p className="text-sm">Select or create a channel to start chatting.</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-3 py-16">
              <div className="h-14 w-14 rounded-2xl bg-violet-50 dark:bg-violet-950 flex items-center justify-center">
                <Hash className="h-7 w-7 text-violet-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Welcome to #{activeChannel?.name}!
                </p>
                <p className="text-xs text-zinc-400 mt-1">This is the beginning of the channel.</p>
              </div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02, duration: 0.15 }}
                >
                  <MessageBubble
                    message={msg}
                    onReact={handleReact}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing indicator */}
        <AnimatePresence>
          {typingUser && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="px-4 py-1"
            >
              <p className="text-xs text-zinc-400 italic">{typingUser} is typing…</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compose box */}
        <div className="px-4 pb-4 pt-2 border-t border-zinc-200 dark:border-zinc-800 flex-shrink-0">
          <form onSubmit={handleSend} className="flex items-end gap-2">
            <div className="flex-1 relative">
              <Textarea
                ref={textareaRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Message #${activeChannel?.name ?? 'channel'}… (Enter to send, Shift+Enter for newline)`}
                rows={1}
                className="resize-none pr-10 min-h-[42px] max-h-32"
                disabled={!activeChannelId}
              />
            </div>
            <Button
              type="submit"
              size="icon"
              disabled={!draft.trim() || postMutation.isPending || !activeChannelId}
              className="h-10 w-10 flex-shrink-0"
            >
              {postMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
