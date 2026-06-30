'use client';

import { CalendarRange, KanbanSquare, List } from 'lucide-react';

import { cn } from '@/lib/utils';

export type TaskView = 'list' | 'kanban' | 'calendar';

const options: { key: TaskView; label: string; icon: typeof List }[] = [
  { key: 'list', label: 'List', icon: List },
  { key: 'kanban', label: 'Board', icon: KanbanSquare },
  { key: 'calendar', label: 'Calendar', icon: CalendarRange },
];

export function ViewSwitcher({ view, onChange }: { view: TaskView; onChange: (v: TaskView) => void }) {
  return (
    <div className="inline-flex rounded-lg border border-border/60 bg-muted/40 p-1">
      {options.map((o) => {
        const Icon = o.icon;
        const active = view === o.key;
        return (
          <button
            key={o.key}
            type="button"
            onClick={() => onChange(o.key)}
            aria-pressed={active}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
              active ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
