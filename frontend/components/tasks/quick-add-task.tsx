'use client';

import * as React from 'react';
import { Loader2, Plus } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { useCreateTask } from '@/hooks/use-tasks';

/** Inline single-field quick add for fast task capture. */
export function QuickAddTask() {
  const [title, setTitle] = React.useState('');
  const createTask = useCreateTask();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setTitle('');
    await createTask.mutateAsync({ title: t });
  };

  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-2 rounded-xl border border-border/60 bg-card/50 px-3 py-2 backdrop-blur"
    >
      <Plus className="h-4 w-4 text-muted-foreground" />
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Quick add a task and press Enter…"
        className="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
      />
      {createTask.isPending && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
    </form>
  );
}
