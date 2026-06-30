'use client';

import { motion } from 'framer-motion';
import { CalendarPlus, CheckCircle2, History, RefreshCw, Sparkles, type LucideIcon } from 'lucide-react';

import { SectionCard } from '@/components/common/section-card';
import { recentActivity } from '@/mock/dashboard';
import type { ActivityKind } from '@/types/domain';
import { cn } from '@/lib/utils';

const config: Record<ActivityKind, { icon: LucideIcon; tone: string }> = {
  'task-completed': { icon: CheckCircle2, tone: 'text-emerald-500 bg-emerald-500/10' },
  'ai-recommendation': { icon: Sparkles, tone: 'text-accent bg-accent/10' },
  rescheduled: { icon: RefreshCw, tone: 'text-amber-500 bg-amber-500/10' },
  'calendar-update': { icon: CalendarPlus, tone: 'text-blue-500 bg-blue-500/10' },
};

/** Section 11 — recent activity feed. */
export function RecentActivity({ index }: { index?: number }) {
  return (
    <SectionCard index={index} title="Recent Activity" icon={History}>
      <ul className="space-y-1">
        {recentActivity.map((item, i) => {
          const { icon: Icon, tone } = config[item.kind];
          return (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: i * 0.05 }}
              className="flex items-start gap-3 rounded-lg px-1.5 py-2"
            >
              <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', tone)}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p className="truncate text-xs text-muted-foreground">{item.detail}</p>
              </div>
              <span className="shrink-0 text-[11px] text-muted-foreground">{item.timeAgo}</span>
            </motion.li>
          );
        })}
      </ul>
    </SectionCard>
  );
}
