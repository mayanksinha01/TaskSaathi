'use client';

import { motion } from 'framer-motion';
import { CalendarClock } from 'lucide-react';

import { SectionCard } from '@/components/common/section-card';
import { timeline } from '@/mock/dashboard';
import type { TimelineBlock } from '@/types/domain';
import { cn } from '@/lib/utils';

const dotColor: Record<TimelineBlock['kind'], string> = {
  break: 'bg-slate-400',
  study: 'bg-blue-500',
  meeting: 'bg-purple-500',
  focus: 'bg-primary',
  personal: 'bg-emerald-500',
  task: 'bg-accent',
  deadline: 'bg-red-500',
};

/** Section 5 — animated vertical timeline of the day. */
export function SmartTimeline({ index }: { index?: number }) {
  return (
    <SectionCard index={index} title="Smart Timeline" description="Your day at a glance" icon={CalendarClock}>
      <ol className="relative ml-2">
        {/* vertical rail */}
        <span className="absolute left-[5px] top-1 h-[calc(100%-0.5rem)] w-px bg-border" aria-hidden />
        {timeline.map((block, i) => (
          <motion.li
            key={block.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: i * 0.06 }}
            className="relative flex gap-4 pb-4 last:pb-0"
          >
            <span
              className={cn('relative z-10 mt-1 h-3 w-3 shrink-0 rounded-full ring-4 ring-card', dotColor[block.kind])}
            />
            <div className="-mt-0.5 flex min-w-0 flex-1 items-baseline justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{block.title}</p>
                {block.description && (
                  <p className="truncate text-xs text-muted-foreground">{block.description}</p>
                )}
              </div>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{block.time}</span>
            </div>
          </motion.li>
        ))}
      </ol>
    </SectionCard>
  );
}
