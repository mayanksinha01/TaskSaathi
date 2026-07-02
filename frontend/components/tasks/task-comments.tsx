'use client';

import { useState, useRef } from 'react';
import { MessageSquare, Send, ChevronDown, ChevronUp, Loader2, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useTaskComments, useAddComment, useDeleteComment } from '@/hooks/use-chat';
import { cn } from '@/lib/utils';

interface TaskCommentsProps {
  taskId: string;
  workspaceId?: string;
  className?: string;
}

function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

function renderContent(content: string): React.ReactNode {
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

export function TaskComments({ taskId, workspaceId, className }: TaskCommentsProps) {
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState('');
  const { data: comments = [], isLoading } = useTaskComments(taskId);
  const addMutation = useAddComment(taskId);
  const deleteMutation = useDeleteComment(taskId);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    await addMutation.mutateAsync({ content: draft.trim(), workspaceId });
    setDraft('');
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className={cn('border-t border-zinc-100 dark:border-zinc-800 pt-3', className)}>
      {/* Toggle button */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors mb-2"
      >
        <MessageSquare className="h-4 w-4" />
        <span>Comments</span>
        {comments.length > 0 && (
          <span className="inline-flex items-center justify-center h-4.5 min-w-[1.125rem] px-1 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 text-[10px] font-bold">
            {comments.length}
          </span>
        )}
        {expanded ? <ChevronUp className="h-3.5 w-3.5 ml-auto" /> : <ChevronDown className="h-3.5 w-3.5 ml-auto" />}
      </button>

      {expanded && (
        <div className="space-y-3">
          {/* Comments list */}
          {isLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
            </div>
          ) : comments.length === 0 ? (
            <p className="text-xs text-zinc-400 text-center py-2">No comments yet. Be the first!</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {comments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-2.5 group">
                  <div className="flex-shrink-0 h-7 w-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-semibold">
                    {getInitials(comment.authorName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">{comment.authorName}</span>
                      <span className="text-[10px] text-zinc-400">
                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5 leading-relaxed whitespace-pre-wrap">
                      {renderContent(comment.content)}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteMutation.mutate(comment.id)}
                    className="opacity-0 group-hover:opacity-100 flex-shrink-0 h-5 w-5 flex items-center justify-center text-zinc-400 hover:text-red-500 transition-all"
                    title="Delete comment"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Compose */}
          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <Textarea
              ref={textareaRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Add a comment… (⌘↵ to send, @name to mention)"
              rows={2}
              className="resize-none text-xs flex-1"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!draft.trim() || addMutation.isPending}
              className="h-9 w-9 flex-shrink-0"
            >
              {addMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
