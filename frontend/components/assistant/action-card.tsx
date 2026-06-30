'use client';

import { motion } from 'framer-motion';
import {
  BarChart3,
  CalendarRange,
  ListChecks,
  ListTree,
  Sparkles,
  Target,
  TimerReset,
  type LucideIcon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { ActionCard as ActionCardType, ActionType } from '@/types/assistant';
import { cn } from '@/lib/utils';

export const ACTION_META: Record<ActionType, { icon: LucideIcon; gradient: string; label: string }> = {
  prioritize_today: { icon: ListChecks, gradient: 'from-blue-500 to-indigo-600', label: "Prioritize today" },
  study_schedule: { icon: CalendarRange, gradient: 'from-violet-500 to-purple-600', label: 'Study schedule' },
  break_down_task: { icon: ListTree, gradient: 'from-emerald-500 to-teal-600', label: 'Break down task' },
  reschedule_overdue: { icon: TimerReset, gradient: 'from-amber-500 to-orange-600', label: 'Reschedule overdue' },
  weekly_planning: { icon: CalendarRange, gradient: 'from-sky-500 to-cyan-600', label: 'Weekly planning' },
  productivity_insights: { icon: BarChart3, gradient: 'from-fuchsia-500 to-pink-600', label: 'Productivity insights' },
  goal_recommendations: { icon: Target, gradient: 'from-rose-500 to-red-600', label: 'Goal recommendations' },
};

interface ActionCardProps {
  card: ActionCardType;
  onCta?: (card: ActionCardType) => void;
}

/** Reusable structured action card rendered inside assistant replies. */
export function ActionCard({ card, onCta }: ActionCardProps) {
  const meta = ACTION_META[card.type];
  const Icon = meta?.icon ?? Sparkles;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden rounded-xl border border-border/60 bg-card/70 shadow-sm backdrop-blur"
    >
      <div className="flex items-center gap-2.5 border-b border-border/60 px-4 py-3">
        <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br text-white', meta?.gradient)}>
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{card.title}</p>
          <p className="truncate text-xs text-muted-foreground">{card.description}</p>
        </div>
      </div>

      <ul className="divide-y divide-border/50">
        {card.items.map((item, i) => (
          <li key={i} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{item.label}</p>
              {item.detail && <p className="truncate text-xs text-muted-foreground">{item.detail}</p>}
            </div>
            {item.meta && (
              <span className="shrink-0 rounded-md bg-muted/70 px-2 py-0.5 text-[11px] text-muted-foreground">
                {item.meta}
              </span>
            )}
          </li>
        ))}
      </ul>

      {card.cta && (
        <div className="px-4 py-3">
          <Button size="sm" className="w-full rounded-lg" onClick={() => onCta?.(card)}>
            {card.cta}
          </Button>
        </div>
      )}
    </motion.div>
  );
}
