'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CalendarDays } from 'lucide-react';

import { SectionCard } from '@/components/common/section-card';
import { useCalendarEvents } from '@/hooks/use-calendar';
import { todayKey, weekDays } from '@/lib/planner-utils';
import type { CalendarEventKind } from '@/types/domain';
import { cn } from '@/lib/utils';

const kindChip: Record<CalendarEventKind, string> = {
  deadline: 'bg-red-500/15 text-red-500',
  meeting: 'bg-purple-500/15 text-purple-500',
  study: 'bg-blue-500/15 text-blue-500',
  task: 'bg-accent/15 text-accent',
  personal: 'bg-emerald-500/15 text-emerald-500',
};

const legend: { kind: CalendarEventKind; label: string }[] = [
  { kind: 'deadline', label: 'Deadlines' },
  { kind: 'meeting', label: 'Meetings' },
  { kind: 'study', label: 'Study' },
  { kind: 'task', label: 'Task blocks' },
];

/** Section 6 — compact weekly calendar preview. */
export function WeeklyCalendarPreview({ index }: { index?: number }) {
  const today = React.useMemo(() => todayKey(), []);
  const days = React.useMemo(() => weekDays(today), [today]);
  
  const startDate = days[0]?.key;
  const endDate = days[6]?.key;

  const { data: events = [], isLoading } = useCalendarEvents(startDate, endDate);

  return (
    <SectionCard
      index={index}
      title="This Week"
      icon={CalendarDays}
      action={
        <div className="hidden flex-wrap items-center gap-3 sm:flex">
          {legend.map((l) => (
            <span key={l.kind} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className={cn('h-2 w-2 rounded-full', kindChip[l.kind].split(' ')[0])} />
              {l.label}
            </span>
          ))}
        </div>
      }
    >
      {isLoading ? (
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-muted/40" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-2">
          {days.map((day, di) => {
            const dayEvents = events.filter((e) => e.date === day.key);
            return (
              <div key={day.key} className="min-w-0">
                <div className="mb-2 text-center">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{day.label}</p>
                  <p
                    className={cn(
                      'mx-auto mt-1 flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium',
                      day.isToday ? 'bg-primary text-primary-foreground' : 'text-foreground',
                    )}
                  >
                    {day.dayNum}
                  </p>
                </div>
                <div className="space-y-1.5">
                  {dayEvents.map((e, ei) => (
                    <motion.div
                      key={e.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: di * 0.03 + ei * 0.05 }}
                      title={`${e.start} · ${e.title}`}
                      className={cn('truncate rounded-md px-1.5 py-1 text-[10px] font-medium', kindChip[e.kind])}
                    >
                      {e.title}
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}
