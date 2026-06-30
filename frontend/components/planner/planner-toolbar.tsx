'use client';

import { CalendarDays, CalendarRange, ChevronLeft, ChevronRight, Hand, Sparkles } from 'lucide-react';

import { formatLongDate, formatWeekRange } from '@/lib/planner-utils';
import { usePlannerStore, type PlanMode, type PlannerView } from '@/store/planner-store';
import { cn } from '@/lib/utils';

const views: { key: PlannerView; label: string; icon: typeof CalendarDays }[] = [
  { key: 'daily', label: 'Daily', icon: CalendarDays },
  { key: 'weekly', label: 'Weekly', icon: CalendarRange },
];

const modes: { key: PlanMode; label: string; icon: typeof Hand }[] = [
  { key: 'manual', label: 'Manual', icon: Hand },
  { key: 'auto', label: 'AI Plan', icon: Sparkles },
];

export function PlannerToolbar() {
  const view = usePlannerStore((s) => s.view);
  const planMode = usePlannerStore((s) => s.planMode);
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const setView = usePlannerStore((s) => s.setView);
  const setPlanMode = usePlannerStore((s) => s.setPlanMode);
  const goPrev = usePlannerStore((s) => s.goPrev);
  const goNext = usePlannerStore((s) => s.goNext);
  const goToday = usePlannerStore((s) => s.goToday);

  const label = !selectedDate
    ? ''
    : view === 'weekly'
      ? formatWeekRange(selectedDate)
      : formatLongDate(selectedDate);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            aria-label="Previous"
            onClick={goPrev}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            Today
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={goNext}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <p className="text-sm font-semibold">{label}</p>
      </div>

      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-lg border border-border/60 bg-muted/40 p-1">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = planMode === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setPlanMode(m.key)}
                aria-pressed={active}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                  active ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-lg border border-border/60 bg-muted/40 p-1">
          {views.map((v) => {
            const Icon = v.icon;
            const active = view === v.key;
            return (
              <button
                key={v.key}
                type="button"
                onClick={() => setView(v.key)}
                aria-pressed={active}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                  active ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{v.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
