'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useCreateTask, useUpdateTask } from '@/hooks/use-tasks';
import { useTaskUiStore } from '@/store/task-ui-store';
import { cn } from '@/lib/utils';

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  description: z.string().max(2000).optional(),
  status: z.enum(['todo', 'in_progress', 'done']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  category: z.string().max(80),
  tags: z.string().optional(),
  dueDate: z.string().optional(),
  estimatedDuration: z.coerce.number().min(0).max(100000),
  energyRequirement: z.enum(['low', 'medium', 'high']),
  focusLevel: z.enum(['low', 'medium', 'high']),
});

type FormValues = z.infer<typeof schema>;

const selectClass =
  'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring';

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
      {error && <span className="block text-xs text-red-500">{error}</span>}
    </label>
  );
}

/** Convert an ISO datetime to the value expected by <input type="datetime-local">. */
function toLocalInput(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
}

export function TaskComposerDialog() {
  const { composerOpen, editingTask, closeComposer } = useTaskUiStore();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const isEdit = Boolean(editingTask);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      category: 'General',
      tags: '',
      dueDate: '',
      estimatedDuration: 30,
      energyRequirement: 'medium',
      focusLevel: 'medium',
    },
  });

  // Reset the form whenever the dialog opens (create vs edit).
  React.useEffect(() => {
    if (!composerOpen) return;
    reset({
      title: editingTask?.title ?? '',
      description: editingTask?.description ?? '',
      status: editingTask?.status ?? 'todo',
      priority: editingTask?.priority ?? 'medium',
      category: editingTask?.category ?? 'General',
      tags: editingTask?.tags.join(', ') ?? '',
      dueDate: toLocalInput(editingTask?.dueDate),
      estimatedDuration: editingTask?.estimatedDuration ?? 30,
      energyRequirement: editingTask?.energyRequirement ?? 'medium',
      focusLevel: editingTask?.focusLevel ?? 'medium',
    });
  }, [composerOpen, editingTask, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      title: values.title.trim(),
      description: values.description?.trim() || null,
      status: values.status,
      priority: values.priority,
      category: values.category.trim() || 'General',
      tags: (values.tags ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null,
      estimatedDuration: values.estimatedDuration,
      energyRequirement: values.energyRequirement,
      focusLevel: values.focusLevel,
    };

    if (isEdit && editingTask) {
      await updateTask.mutateAsync({ id: editingTask.id, data: payload });
    } else {
      await createTask.mutateAsync(payload);
    }
    closeComposer();
  });

  return (
    <Dialog open={composerOpen} onOpenChange={(o) => !o && closeComposer()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit task' : 'New task'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update the details of your task.' : 'Capture what needs to get done.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Title" error={errors.title?.message}>
            <Input autoFocus placeholder="e.g. Finish DBMS assignment" {...register('title')} />
          </Field>

          <Field label="Description">
            <Textarea placeholder="Add details, links, or context…" {...register('description')} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Status">
              <select className={selectClass} {...register('status')}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </Field>
            <Field label="Priority">
              <select className={selectClass} {...register('priority')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <Input placeholder="General" {...register('category')} />
            </Field>
            <Field label="Tags (comma separated)">
              <Input placeholder="university, urgent" {...register('tags')} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Due date">
              <Input type="datetime-local" className={cn('block')} {...register('dueDate')} />
            </Field>
            <Field label="Estimated minutes" error={errors.estimatedDuration?.message}>
              <Input type="number" min={0} step={5} {...register('estimatedDuration')} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Energy required">
              <select className={selectClass} {...register('energyRequirement')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </Field>
            <Field label="Focus level">
              <select className={selectClass} {...register('focusLevel')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </Field>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={closeComposer}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isEdit ? 'Save changes' : 'Create task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
