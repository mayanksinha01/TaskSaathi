'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Trash2, CheckCircle2, Calendar, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Goal } from '@/services/goals-api';

interface GoalProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  className?: string;
}

export function GoalProgressRing({
  progress,
  size = 60,
  strokeWidth = 5,
  color = '#6366f1',
  className,
}: GoalProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <svg width={size} height={size} className={cn('rotate-[-90deg]', className)}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-muted/30"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1, ease: 'easeOut' }}
      />
    </svg>
  );
}

interface GoalCardProps {
  goal: Goal;
  onDelete?: (id: string) => void;
  index?: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  learning: '#3b82f6',
  fitness: '#10b981',
  career: '#8b5cf6',
  personal: '#6366f1',
  financial: '#f59e0b',
  health: '#ef4444',
  other: '#64748b',
};

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  active: { label: 'Active', cls: 'bg-blue-500/15 text-blue-400' },
  achieved: { label: 'Achieved', cls: 'bg-emerald-500/15 text-emerald-400' },
  paused: { label: 'Paused', cls: 'bg-amber-500/15 text-amber-400' },
  failed: { label: 'Failed', cls: 'bg-red-500/15 text-red-400' },
};

export function GoalCard({ goal, onDelete, index = 0 }: GoalCardProps) {
  const color = goal.color || CATEGORY_COLORS[goal.category] || '#6366f1';
  const badge = STATUS_BADGE[goal.status] || { label: 'Active', cls: 'bg-blue-500/15 text-blue-400' };
  const completedMilestones = goal.milestones.filter((m) => m.isCompleted).length;
  const daysLeft = goal.targetDate
    ? Math.ceil(
        (new Date(goal.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
      )
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut', delay: index * 0.05 }}
      className="group relative flex flex-col gap-4 rounded-2xl border border-border/60 bg-card/70 p-5 backdrop-blur-sm transition-all hover:border-border hover:shadow-lg"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
            style={{ background: `${color}22`, border: `1.5px solid ${color}44` }}
          >
            <span style={{ color }}>{goal.icon === 'target' ? '🎯' : '⭐'}</span>
          </div>
          <div>
            <p className="font-semibold leading-tight">{goal.title}</p>
            <p className="text-xs capitalize text-muted-foreground">{goal.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', badge.cls)}>
            {badge.label}
          </span>
          {onDelete && (
            <button
              onClick={() => onDelete(goal.id)}
              className="hidden rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive group-hover:flex"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-4">
        <GoalProgressRing progress={goal.progress} size={56} color={color} />
        <div className="flex-1">
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold" style={{ color }}>
              {goal.progress.toFixed(0)}%
            </span>
            <span className="text-xs text-muted-foreground">
              {goal.currentValue.toFixed(0)} / {goal.targetValue.toFixed(0)}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted/40">
            <motion.div
              className="h-full rounded-full"
              style={{ background: color }}
              initial={{ width: 0 }}
              animate={{ width: `${goal.progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          {goal.milestones.length > 0 && (
            <p className="mt-1 text-xs text-muted-foreground">
              {completedMilestones}/{goal.milestones.length} milestones
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-border/40 pt-3">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {daysLeft !== null && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {daysLeft > 0 ? `${daysLeft}d left` : 'Overdue'}
            </span>
          )}
          {goal.tags.length > 0 && (
            <span className="flex items-center gap-1">
              <Tag className="h-3 w-3" />
              {goal.tags[0]}
            </span>
          )}
        </div>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-xs',
            goal.priority === 'high'
              ? 'bg-red-500/10 text-red-400'
              : goal.priority === 'medium'
                ? 'bg-amber-500/10 text-amber-400'
                : 'bg-green-500/10 text-green-400',
          )}
        >
          {goal.priority}
        </span>
      </div>
    </motion.div>
  );
}

interface GoalMilestoneCardProps {
  title: string;
  isCompleted: boolean;
  targetValue: number;
  onComplete?: () => void;
}

export function GoalMilestoneCard({
  title,
  isCompleted,
  targetValue,
  onComplete,
}: GoalMilestoneCardProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl border border-border/50 bg-background/40 px-4 py-3',
        isCompleted && 'opacity-60',
      )}
    >
      <button
        onClick={onComplete}
        disabled={isCompleted}
        className={cn(
          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
          isCompleted
            ? 'border-emerald-500 bg-emerald-500 text-white'
            : 'border-muted-foreground/40 hover:border-primary',
        )}
      >
        {isCompleted && <CheckCircle2 className="h-3.5 w-3.5" />}
      </button>
      <span className={cn('flex-1 text-sm', isCompleted && 'line-through')}>{title}</span>
      <span className="text-xs text-muted-foreground">+{targetValue}</span>
    </div>
  );
}
