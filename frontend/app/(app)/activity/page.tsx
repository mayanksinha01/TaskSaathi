'use client';

import { useState } from 'react';
import { Activity, CheckSquare, Target, CalendarDays, MessageSquare, FileText, Sparkles, Users, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ActivityItem } from '@/components/workspace/activity-item';
import { useActivityFeed } from '@/hooks/use-chat';
import { useWorkspaces } from '@/hooks/use-workspace';
import { cn } from '@/lib/utils';

const ENTITY_FILTERS = [
  { label: 'All', value: undefined, icon: Activity },
  { label: 'Tasks', value: 'task', icon: CheckSquare },
  { label: 'Goals', value: 'goal', icon: Target },
  { label: 'Calendar', value: 'calendar', icon: CalendarDays },
  { label: 'Comments', value: 'comment', icon: MessageSquare },
  { label: 'Files', value: 'file', icon: FileText },
  { label: 'AI', value: 'ai', icon: Sparkles },
  { label: 'Members', value: 'member', icon: Users },
] as const;

type EntityFilter = (typeof ENTITY_FILTERS)[number]['value'];

export default function ActivityPage() {
  const { data: workspaces = [] } = useWorkspaces();
  const currentWs = workspaces[0] ?? null;

  const [filter, setFilter] = useState<EntityFilter>(undefined);

  const { data: activity = [], isLoading, refetch } = useActivityFeed(
    currentWs?.id,
    filter ?? undefined,
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Activity Timeline</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Track everything that happens in your workspace.
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={() => refetch()} title="Refresh">
          <Activity className="h-4 w-4" />
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-1.5">
        {ENTITY_FILTERS.map(({ label, value, icon: Icon }) => (
          <button
            key={label}
            onClick={() => setFilter(value)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all',
              filter === value
                ? 'bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700',
            )}
          >
            <Icon className="h-3 w-3" />
            {label}
          </button>
        ))}
      </div>

      {/* Feed */}
      <div className="space-y-0">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
          </div>
        ) : activity.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center space-y-3"
          >
            <div className="h-16 w-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
              <Activity className="h-8 w-8 text-zinc-300" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">No activity yet</p>
              <p className="text-xs text-zinc-400 mt-1">
                {filter
                  ? `No ${filter} events found. Try a different filter.`
                  : 'Start working on tasks, goals, or chat to see activity here.'}
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-[1.5rem] top-0 bottom-0 w-px bg-zinc-200 dark:bg-zinc-800" />

            <AnimatePresence>
              {activity.map((log, i) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="relative"
                >
                  <ActivityItem log={log} className="pl-2" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Footer count */}
      {activity.length > 0 && (
        <p className="text-center text-xs text-zinc-400">
          Showing {activity.length} events
        </p>
      )}
    </div>
  );
}
