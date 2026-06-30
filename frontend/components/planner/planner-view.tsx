'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CalendarRange, Plus, RefreshCw } from 'lucide-react';

import { DailyTimeline } from '@/components/planner/daily-timeline';
import { GeneratedDaySchedule } from '@/components/planner/generated-day-schedule';
import { GeneratedWeekSchedule } from '@/components/planner/generated-week-schedule';
import { PlannerSidebar } from '@/components/planner/planner-sidebar';
import { PlannerSummary } from '@/components/planner/planner-summary';
import { PlannerToolbar } from '@/components/planner/planner-toolbar';
import { WeeklyPlanner } from '@/components/planner/weekly-planner';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useDailySchedule, useWeeklySchedule, useRegenerateSchedule } from '@/hooks/use-planner';
import { PlannerRecommendations } from '@/components/planner/planner-recommendations';
import { useTasks } from '@/hooks/use-tasks';
import { useTaskUiStore } from '@/store/task-ui-store';
import { usePlannerStore } from '@/store/planner-store';
import {
  dateKey,
  formatLongDate,
  formatWeekRange,
  isScheduled,
  tasksOnDay,
  weekDays,
} from '@/lib/planner-utils';
import type { Task } from '@/types/domain';

function PlannerSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Skeleton className="h-[480px] rounded-2xl" />
      <div className="space-y-4">
        <Skeleton className="h-52 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}

export function PlannerView() {
  const view = usePlannerStore((s) => s.view);
  const planMode = usePlannerStore((s) => s.planMode);
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const ensureToday = usePlannerStore((s) => s.ensureToday);
  const openCreate = useTaskUiStore((s) => s.openCreate);

  React.useEffect(() => ensureToday(), [ensureToday]);

  const { data, isLoading, isError, refetch, isFetching } = useTasks({ pageSize: 100 });
  const tasks = React.useMemo<Task[]>(() => data?.items ?? [], [data]);

  // Fetch schedules in both auto and manual modes so conflict detection is always active!
  const weekStartKey = selectedDate ? weekDays(selectedDate)[0]!.key : '';
  const daily = useDailySchedule(selectedDate, view === 'daily');
  const weekly = useWeeklySchedule(weekStartKey, view === 'weekly');

  const regenerateMutation = useRegenerateSchedule();

  const handleFixAll = React.useCallback(async () => {
    if (view === 'weekly') {
      await regenerateMutation.mutateAsync({ weekStart: weekStartKey });
    } else {
      await regenerateMutation.mutateAsync({ date: selectedDate });
    }
  }, [view, selectedDate, weekStartKey, regenerateMutation]);

  const conflicts = React.useMemo(() => {
    if (view === 'weekly') return weekly.data?.conflicts ?? [];
    return daily.data?.conflicts ?? [];
  }, [view, daily.data, weekly.data]);

  const recommendations = React.useMemo(() => {
    if (view === 'weekly') return weekly.data?.recommendations ?? [];
    return daily.data?.recommendations ?? [];
  }, [view, daily.data, weekly.data]);

  const { scopedTasks, scopeLabel } = React.useMemo(() => {
    if (!selectedDate) return { scopedTasks: [] as Task[], scopeLabel: '' };
    if (view === 'weekly') {
      const keys = new Set(weekDays(selectedDate).map((d) => d.key));
      return {
        scopedTasks: tasks.filter((t) => t.dueDate && keys.has(dateKey(new Date(t.dueDate)))),
        scopeLabel: formatWeekRange(selectedDate),
      };
    }
    return { scopedTasks: tasksOnDay(tasks, selectedDate), scopeLabel: formatLongDate(selectedDate) };
  }, [tasks, selectedDate, view]);

  const unscheduled = React.useMemo(() => tasks.filter((t) => !isScheduled(t)), [tasks]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Planner</h1>
          <p className="text-sm text-muted-foreground">Block time and reschedule by dragging.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="gap-2 rounded-xl"
            onClick={handleFixAll}
            disabled={regenerateMutation.isPending}
          >
            <RefreshCw className={`h-4 w-4 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} />
            Regenerate Schedule
          </Button>
          <Button onClick={openCreate} className="gap-2 rounded-xl">
            <Plus className="h-4 w-4" /> New Task
          </Button>
        </div>
      </div>

      <PlannerToolbar />

      {isError ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-12 text-center">
          <AlertCircle className="h-6 w-6 text-red-500" />
          <p className="text-sm text-red-600 dark:text-red-400">
            Couldn’t load your tasks. Make sure the backend is running.
          </p>
          <Button variant="outline" className="gap-2" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} /> Retry
          </Button>
        </div>
      ) : isLoading || !selectedDate ? (
        <PlannerSkeleton />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CalendarRange}
          title="Nothing to plan yet"
          description="Create a task with a due date and it will appear on your planner."
          action={
            <Button onClick={openCreate} className="gap-2 rounded-xl">
              <Plus className="h-4 w-4" /> Create your first task
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${planMode}-${view}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {planMode === 'manual' ? (
                view === 'daily' ? (
                  <DailyTimeline tasks={tasks} selectedDate={selectedDate} />
                ) : (
                  <WeeklyPlanner tasks={tasks} selectedDate={selectedDate} />
                )
              ) : view === 'daily' ? (
                <GeneratedDaySchedule
                  schedule={daily.data}
                  isLoading={daily.isLoading}
                  isError={daily.isError}
                  onRetry={() => daily.refetch()}
                />
              ) : (
                <GeneratedWeekSchedule
                  schedule={weekly.data}
                  isLoading={weekly.isLoading}
                  isError={weekly.isError}
                  onRetry={() => weekly.refetch()}
                />
              )}
            </motion.div>
          </AnimatePresence>

          <aside className="space-y-4">
            <PlannerRecommendations
              conflicts={conflicts}
              recommendations={recommendations}
              onFixAll={handleFixAll}
              isFixing={regenerateMutation.isPending}
            />
            <PlannerSummary scopedTasks={scopedTasks} unscheduledCount={unscheduled.length} scopeLabel={scopeLabel} />
            <PlannerSidebar tasks={unscheduled} />
          </aside>
        </div>
      )}
    </div>
  );
}
