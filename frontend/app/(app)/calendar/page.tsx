'use client';

import * as React from 'react';
import { CalendarDays, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { SectionCard } from '@/components/common/section-card';
import { TaskCalendarView } from '@/components/tasks/task-calendar-view';
import { useCalendarEvents } from '@/hooks/use-calendar';
import { useTasks } from '@/hooks/use-tasks';
import { useRegenerateSchedule } from '@/hooks/use-planner';
import { todayKey, weekDays } from '@/lib/planner-utils';
import { cn } from '@/lib/utils';
import type { CalendarEventKind } from '@/types/domain';

type ViewMode = 'week' | 'month';

const kindChip: Record<CalendarEventKind, string> = {
  deadline: 'bg-red-500/15 border-red-500/30 text-red-500',
  meeting: 'bg-purple-500/15 border-purple-500/30 text-purple-500',
  study: 'bg-blue-500/15 border-blue-500/30 text-blue-500',
  task: 'bg-accent/15 border-accent/30 text-accent',
  personal: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500',
};

export default function CalendarPage() {
  const [view, setView] = React.useState<ViewMode>('week');
  const today = React.useMemo(() => todayKey(), []);
  const days = React.useMemo(() => weekDays(today), [today]);

  const startDate = days[0]?.key;
  const endDate = days[6]?.key;

  // Hooks for fetching calendar and task data
  const { data: events = [], isLoading: loadEvents } = useCalendarEvents(startDate, endDate);
  const { data: tasksData, isLoading: loadTasks } = useTasks({ pageSize: 1000 });
  const regenerate = useRegenerateSchedule();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Schedule & Calendar</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Consolidated planner scheduling around the commitments already on your calendar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Toggle Switch */}
          <div className="flex rounded-xl bg-muted/65 p-1 border border-border/40">
            <button
              onClick={() => setView('week')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                view === 'week' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Week View
            </button>
            <button
              onClick={() => setView('month')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                view === 'month' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Month View
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => regenerate.mutate({})}
            disabled={regenerate.isPending}
            className="rounded-xl gap-1.5"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', regenerate.isPending && 'animate-spin')} />
            {regenerate.isPending ? 'Regenerating...' : 'Optimize Schedule'}
          </Button>
        </div>
      </div>

      {/* Main View Display */}
      <AnimatePresence mode="wait">
        {view === 'week' ? (
          <motion.div
            key="week-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
          >
            <SectionCard
              title="Weekly Planner"
              description="Unified daily schedule blocks (meetings, study blocks, tasks)"
              icon={CalendarDays}
            >
              {loadEvents ? (
                <div className="grid grid-cols-7 gap-3 py-12">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className="h-44 animate-pulse rounded-2xl bg-muted/40" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-7">
                  {days.map((day, di) => {
                    const dayEvents = events.filter((e) => e.date === day.key);
                    return (
                      <div
                        key={day.key}
                        className={cn(
                          'rounded-2xl border p-3 min-h-[300px] flex flex-col',
                          day.isToday
                            ? 'bg-primary/5 border-primary/30 ring-1 ring-primary/20 shadow-sm shadow-primary/5'
                            : 'bg-background/40 border-border/50',
                        )}
                      >
                        {/* Day Header */}
                        <div className="text-center pb-3 border-b border-border/30 mb-3">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            {day.label}
                          </p>
                          <p
                            className={cn(
                              'mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full text-base font-semibold',
                              day.isToday ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/25' : 'text-foreground',
                            )}
                          >
                            {day.dayNum}
                          </p>
                        </div>

                        {/* Event List */}
                        <div className="space-y-2 flex-grow">
                          {dayEvents.length === 0 ? (
                            <p className="text-[10px] text-muted-foreground text-center py-8">
                              Free day
                            </p>
                          ) : (
                            dayEvents.map((e, ei) => (
                              <motion.div
                                key={e.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.2, delay: di * 0.02 + ei * 0.03 }}
                                className={cn(
                                  'rounded-xl border p-2.5 text-xs font-semibold leading-normal shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-all hover:scale-[1.01] hover:brightness-[1.02]',
                                  kindChip[e.kind],
                                )}
                              >
                                <p className="truncate text-foreground font-bold">{e.title}</p>
                                <span className="mt-1 block text-[10px] opacity-75 font-medium">
                                  {e.start} - {e.end}
                                </span>
                              </motion.div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>
          </motion.div>
        ) : (
          <motion.div
            key="month-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
          >
            <TaskCalendarView tasks={tasksData?.items ?? []} isLoading={loadTasks} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
