'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Brain,
  CalendarClock,
  Clock,
  Gauge,
  Pencil,
  Sparkles,
  Trash2,
  TriangleAlert,
  Zap,
} from 'lucide-react';

import { PriorityBadge } from '@/components/common/priority-badge';
import { SectionCard } from '@/components/common/section-card';
import { DeleteTaskDialog } from '@/components/tasks/delete-task-dialog';
import { SubtaskList } from '@/components/tasks/subtask-list';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useTask } from '@/hooks/use-tasks';
import { useTaskUiStore } from '@/store/task-ui-store';
import { STATUS_META, dueMeta, formatDuration } from '@/lib/task-utils';
import { cn } from '@/lib/utils';

function AiStat({ icon: Icon, label, value }: { icon: typeof Zap; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/40 p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <p className="mt-1 text-sm font-semibold capitalize">{value}</p>
    </div>
  );
}

export default function TaskDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;
  const { data: task, isLoading, isError } = useTask(id);
  const openEdit = useTaskUiStore((s) => s.openEdit);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !task) {
    return (
      <div className="mx-auto max-w-3xl">
        <Button asChild variant="ghost" className="mb-4 gap-2">
          <Link href="/tasks">
            <ArrowLeft className="h-4 w-4" /> Back to tasks
          </Link>
        </Button>
        <SectionCard>
          <p className="text-sm text-muted-foreground">
            This task couldn’t be loaded. It may have been deleted, or the backend isn’t running.
          </p>
        </SectionCard>
      </div>
    );
  }

  const due = dueMeta(task.dueDate);
  const status = STATUS_META[task.status];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="ghost" className="gap-2">
          <Link href="/tasks">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2 rounded-xl" onClick={() => openEdit(task)}>
            <Pencil className="h-4 w-4" /> Edit
          </Button>
          <Button
            variant="ghost"
            className="gap-2 rounded-xl text-red-500 hover:text-red-500"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </div>
      </div>

      {/* Overview */}
      <SectionCard>
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', status.chip)}>
            {status.label}
          </span>
          <PriorityBadge priority={task.priority} />
          <Badge variant="secondary">{task.category}</Badge>
          {task.aiGenerated && (
            <Badge variant="accent">
              <Sparkles className="mr-1 h-3 w-3" /> AI generated
            </Badge>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight">{task.title}</h1>
        {task.description && (
          <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{task.description}</p>
        )}

        {task.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {task.tags.map((tag) => (
              <span key={tag} className="rounded-md bg-muted/70 px-2 py-0.5 text-xs text-muted-foreground">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" /> {formatDuration(task.estimatedDuration)} estimated
          </span>
          {due && (
            <span className={cn('flex items-center gap-1.5', due.overdue && 'text-red-500')}>
              <CalendarClock className="h-4 w-4" /> {due.label}
            </span>
          )}
        </div>

        {/* Progress */}
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{task.progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      </SectionCard>

      {/* Subtasks */}
      <SectionCard title="Subtasks" description="Break the work into steps">
        <SubtaskList task={task} />
      </SectionCard>

      {/* AI insights */}
      <SectionCard title="AI Insights" description="AI Priority Engine predictions & scoring" icon={Brain}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <AiStat icon={Sparkles} label="Priority Score" value={`${Math.round(task.aiPriorityScore)}`} />
          <AiStat icon={TriangleAlert} label="Risk Score" value={`${Math.round(task.riskScore)}%`} />
          <AiStat icon={Zap} label="Momentum" value={`${Math.round(task.momentumScore ?? 0)}`} />
          <AiStat icon={Gauge} label="Completion Prob" value={`${Math.round(task.estimatedCompletionProbability ?? 0)}%`} />
        </div>

        {task.recommendationReason && (
          <div className="mt-4 rounded-xl border border-accent/20 bg-accent/5 p-4 text-xs text-accent-foreground">
            <p className="font-semibold text-accent flex items-center gap-1.5 mb-1">
              <Sparkles className="h-3.5 w-3.5" /> Recommendation Reason
            </p>
            <p className="text-muted-foreground leading-relaxed">
              {task.recommendationReason}
            </p>
          </div>
        )}

        {(task.suggestedStartTime || task.predictedCompletionTime) && (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {task.suggestedStartTime && (
              <AiStat
                icon={CalendarClock}
                label="Suggested start"
                value={new Date(task.suggestedStartTime).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              />
            )}
            {task.predictedCompletionTime && (
              <AiStat
                icon={CalendarClock}
                label="Predicted completion"
                value={new Date(task.predictedCompletionTime).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              />
            )}
          </div>
        )}
      </SectionCard>

      <DeleteTaskDialog
        task={task}
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        onDeleted={() => router.push('/tasks')}
      />
    </div>
  );
}
