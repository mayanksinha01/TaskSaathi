'use client';

import * as React from 'react';
import { Check, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { Input } from '@/components/ui/input';
import { useAddSubtask, useDeleteSubtask, useUpdateSubtask } from '@/hooks/use-tasks';
import { useBreakdownTask } from '@/hooks/use-planner';
import type { Task } from '@/types/domain';
import { cn } from '@/lib/utils';

export function SubtaskList({ task }: { task: Task }) {
  const [title, setTitle] = React.useState('');
  const addSubtask = useAddSubtask();
  const updateSubtask = useUpdateSubtask();
  const deleteSubtask = useDeleteSubtask();
  const breakdown = useBreakdownTask();

  const add = async () => {
    const t = title.trim();
    if (!t) return;
    setTitle('');
    await addSubtask.mutateAsync({ taskId: task.id, title: t });
  };

  const suggestSubtasks = async () => {
    try {
      const result = await breakdown.mutateAsync({ taskId: task.id });
      for (const suggestion of result.subtasks) {
        await addSubtask.mutateAsync({ taskId: task.id, title: suggestion.title });
      }
      toast.success(`Added ${result.subtasks.length} suggested subtasks`);
    } catch {
      toast.error('Could not generate subtasks. Is the backend running?');
    }
  };

  return (
    <div className="space-y-2">
      {task.subtasks.length === 0 && (
        <p className="text-sm text-muted-foreground">No subtasks yet. Break this down into steps.</p>
      )}

      <ul className="space-y-1.5">
        {task.subtasks.map((s) => (
          <li
            key={s.id}
            className="group flex items-center gap-2.5 rounded-lg border border-border/50 bg-background/40 px-3 py-2"
          >
            <button
              type="button"
              aria-label={s.isCompleted ? 'Mark incomplete' : 'Mark complete'}
              onClick={() =>
                updateSubtask.mutate({ subtaskId: s.id, taskId: task.id, data: { isCompleted: !s.isCompleted } })
              }
              className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                s.isCompleted ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-muted-foreground/40',
              )}
            >
              {s.isCompleted && <Check className="h-3 w-3" />}
            </button>
            <span className={cn('flex-1 text-sm', s.isCompleted && 'text-muted-foreground line-through')}>
              {s.title}
            </span>
            <button
              type="button"
              aria-label="Delete subtask"
              onClick={() => deleteSubtask.mutate({ subtaskId: s.id, taskId: task.id })}
              className="text-muted-foreground opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Add a subtask…"
          className="h-9"
        />
        <button
          type="button"
          onClick={add}
          disabled={!title.trim()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          aria-label="Add subtask"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={suggestSubtasks}
        disabled={breakdown.isPending}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border/70 px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:opacity-60"
      >
        {breakdown.isPending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Sparkles className="h-3.5 w-3.5 text-accent" />
        )}
        Suggest subtasks with AI
      </button>
    </div>
  );
}

