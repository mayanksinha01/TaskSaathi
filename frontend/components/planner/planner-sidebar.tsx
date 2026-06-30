'use client';

import { Inbox } from 'lucide-react';

import { ScheduleCard } from '@/components/planner/schedule-card';
import { SectionCard } from '@/components/common/section-card';
import type { Task } from '@/types/domain';

/** Backlog of unscheduled tasks — drag a card onto the planner to schedule it. */
export function PlannerSidebar({ tasks }: { tasks: Task[] }) {
  return (
    <SectionCard
      title="Backlog"
      description="Drag onto the planner to schedule"
      icon={Inbox}
      action={<span className="text-xs font-medium text-muted-foreground">{tasks.length}</span>}
      bodyClassName="space-y-2"
    >
      {tasks.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border/60 py-6 text-center text-xs text-muted-foreground">
          Nothing in the backlog. Every task has a slot. 🎉
        </p>
      ) : (
        tasks.map((task) => <ScheduleCard key={task.id} task={task} showTime={false} />)
      )}
    </SectionCard>
  );
}
