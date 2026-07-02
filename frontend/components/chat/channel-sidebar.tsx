'use client';

import { useState } from 'react';
import { Hash, Plus, Loader2, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ChatChannel } from '@/services/workspace-api';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ChannelSidebarProps {
  channels: ChatChannel[];
  activeChannelId?: string;
  onSelect: (channel: ChatChannel) => void;
  onCreateChannel: (name: string, description?: string) => Promise<void>;
  isLoading?: boolean;
}

export function ChannelSidebar({
  channels,
  activeChannelId,
  onSelect,
  onCreateChannel,
  isLoading = false,
}: ChannelSidebarProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [channelName, setChannelName] = useState('');
  const [channelDesc, setChannelDesc] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim()) return;
    setCreating(true);
    try {
      await onCreateChannel(channelName.trim().toLowerCase().replace(/\s+/g, '-'), channelDesc.trim() || undefined);
      setCreateOpen(false);
      setChannelName('');
      setChannelDesc('');
    } finally {
      setCreating(false);
    }
  };

  const general = channels.filter((c) => !c.isDm);
  const dms = channels.filter((c) => c.isDm);

  return (
    <div className="flex flex-col h-full w-60 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
        <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">Team Chat</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => setCreateOpen(true)}
          title="New channel"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 space-y-1 px-2">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
          </div>
        ) : (
          <>
            {/* Channels */}
            <p className="px-2 py-1 text-[10px] uppercase tracking-wider font-semibold text-zinc-400">Channels</p>
            {general.map((ch) => (
              <button
                key={ch.id}
                onClick={() => onSelect(ch)}
                className={cn(
                  'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-left transition-colors',
                  ch.id === activeChannelId
                    ? 'bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 font-medium'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100',
                )}
              >
                <Hash className="h-3.5 w-3.5 flex-shrink-0" />
                <span className="truncate">{ch.name}</span>
              </button>
            ))}

            {/* DMs */}
            {dms.length > 0 && (
              <>
                <p className="px-2 py-1 mt-2 text-[10px] uppercase tracking-wider font-semibold text-zinc-400">Direct Messages</p>
                {dms.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => onSelect(ch)}
                    className={cn(
                      'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-left transition-colors',
                      ch.id === activeChannelId
                        ? 'bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 font-medium'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100',
                    )}
                  >
                    <MessageCircle className="h-3.5 w-3.5 flex-shrink-0" />
                    <span className="truncate">{ch.name}</span>
                  </button>
                ))}
              </>
            )}

            {channels.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-2 text-zinc-400">
                <MessageCircle className="h-8 w-8 opacity-40" />
                <p className="text-xs">No channels yet.<br />Create one to get started.</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create channel dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Channel</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ch-name">Channel name</Label>
              <div className="flex items-center gap-2">
                <Hash className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                <Input
                  id="ch-name"
                  placeholder="e.g. design-review"
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                  required
                  autoFocus
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ch-desc">Description (optional)</Label>
              <Input
                id="ch-desc"
                placeholder="What is this channel about?"
                value={channelDesc}
                onChange={(e) => setChannelDesc(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={creating} className="gap-2">
                {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Channel
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
