'use client';

import { ListTodo } from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';
import { TaskRow } from '@/components/tasks/task-row';
import { Skeleton } from '@/components/ui/skeleton';
import type { Task } from '@/types/domain';

interface TaskListViewProps {
  tasks: Task[];
  isLoading: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskListView({ tasks, isLoading, onEdit, onDelete }: TaskListViewProps) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={ListTodo}
        title="No tasks found"
        description="Try clearing your filters, or create your first task to get started."
      />
    );
  }

  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <TaskRow key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  );
}
