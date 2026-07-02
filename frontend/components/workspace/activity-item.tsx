'use client';

import { formatDistanceToNow } from 'date-fns';
import {
  CheckSquare, Target, CalendarDays, MessageSquare,
  FileText, Sparkles, Users, Edit3,
  BarChart3, type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ActivityLog } from '@/services/workspace-api';

const entityIconMap: Record<string, LucideIcon> = {
  task: CheckSquare,
  goal: Target,
  calendar: CalendarDays,
  comment: MessageSquare,
  file: FileText,
  ai: Sparkles,
  member: Users,
  channel: MessageSquare,
  workspace: Users,
  planner: BarChart3,
};

const actionColorMap: Record<string, string> = {
  created: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
  updated: 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400',
  deleted: 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400',
  commented: 'bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-400',
  assigned: 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400',
  completed: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
  invited: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400',
  removed_member: 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400',
};

const actionVerbs: Record<string, string> = {
  created: 'created',
  updated: 'updated',
  deleted: 'deleted',
  commented: 'commented on',
  assigned: 'assigned',
  completed: 'completed',
  invited: 'invited',
  removed_member: 'removed a member from',
};

function getActionLabel(action: string, entityType: string, entityTitle?: string | null): string {
  const verb = actionVerbs[action] ?? action;
  const subject = entityTitle ? `"${entityTitle}"` : `a ${entityType}`;
  return `${verb} ${subject}`;
}

interface ActivityItemProps {
  log: ActivityLog;
  className?: string;
}

export function ActivityItem({ log, className }: ActivityItemProps) {
  const Icon = entityIconMap[log.entityType] ?? Edit3;
  const colorClass = actionColorMap[log.action] ?? 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400';

  return (
    <div className={cn('flex items-start gap-3 py-3 group', className)}>
      {/* Icon bubble */}
      <div className={cn('flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center', colorClass)}>
        <Icon className="h-4 w-4" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-0.5">
        <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-snug">
          <span className="font-medium">{log.actorName}</span>
          {' '}
          <span className="text-zinc-500 dark:text-zinc-400">
            {getActionLabel(log.action, log.entityType, log.entityTitle)}
          </span>
        </p>
        {Boolean(log.extraData?.preview) && (
          <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate">
            {String(log.extraData!.preview)}
          </p>
        )}
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
        </p>
      </div>
    </div>
  );
}
