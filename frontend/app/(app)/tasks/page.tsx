'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { DeleteTaskDialog } from '@/components/tasks/delete-task-dialog';
import { QuickAddTask } from '@/components/tasks/quick-add-task';
import { TaskCalendarView } from '@/components/tasks/task-calendar-view';
import { TaskKanbanView } from '@/components/tasks/task-kanban-view';
import { TaskListView } from '@/components/tasks/task-list-view';
import { TaskStatsBar } from '@/components/tasks/task-stats-bar';
import { TaskToolbar, type ToolbarState } from '@/components/tasks/task-toolbar';
import { ViewSwitcher, type TaskView } from '@/components/tasks/view-switcher';
import { useTasks } from '@/hooks/use-tasks';
import { useTaskUiStore } from '@/store/task-ui-store';
import type { Task } from '@/types/domain';

export default function TasksPage() {
  const openCreate = useTaskUiStore((s) => s.openCreate);
  const openEdit = useTaskUiStore((s) => s.openEdit);

  const [view, setView] = React.useState<TaskView>('list');
  const [toolbar, setToolbar] = React.useState<ToolbarState>({
    search: '',
    status: '',
    priority: '',
    sortBy: 'created_at',
    order: 'desc',
  });
  const [deleteTarget, setDeleteTarget] = React.useState<Task | null>(null);

  // Debounce the search box so we don't refetch on every keystroke.
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  React.useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(toolbar.search), 300);
    return () => clearTimeout(id);
  }, [toolbar.search]);

  const isBoardOrCalendar = view !== 'list';
  const { data, isLoading, isError } = useTasks({
    search: debouncedSearch || undefined,
    // Board columns / calendar need every status.
    status: isBoardOrCalendar ? undefined : toolbar.status || undefined,
    priority: toolbar.priority || undefined,
    sortBy: toolbar.sortBy,
    order: toolbar.order,
    pageSize: 100,
  });

  const tasks = data?.items ?? [];
  const patch = (p: Partial<ToolbarState>) => setToolbar((s) => ({ ...s, ...p }));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Tasks</h1>
          <p className="text-sm text-muted-foreground">Plan, organize, and track your work.</p>
        </div>
        <div className="flex items-center gap-2">
          <ViewSwitcher view={view} onChange={setView} />
          <Button onClick={openCreate} className="gap-2 rounded-xl">
            <Plus className="h-4 w-4" /> New Task
          </Button>
        </div>
      </div>

      <TaskStatsBar />

      <QuickAddTask />

      <div className="flex flex-col gap-4">
        <TaskToolbar state={toolbar} onChange={patch} hideStatus={isBoardOrCalendar} />

        {isError && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-600 dark:text-amber-400">
            Couldn’t reach the task API. Start the backend (<code>uvicorn app.main:app</code>) and seed
            demo data with <code>python -m scripts.seed_tasks</code>.
          </div>
        )}

        {view === 'list' && (
          <TaskListView tasks={tasks} isLoading={isLoading} onEdit={openEdit} onDelete={setDeleteTarget} />
        )}
        {view === 'kanban' && (
          <TaskKanbanView tasks={tasks} isLoading={isLoading} onEdit={openEdit} onDelete={setDeleteTarget} />
        )}
        {view === 'calendar' && <TaskCalendarView tasks={tasks} isLoading={isLoading} />}
      </div>

      <DeleteTaskDialog
        task={deleteTarget}
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      />
    </div>
  );
}
