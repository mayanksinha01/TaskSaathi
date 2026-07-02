'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Flame, CheckCircle2, Circle, Plus, Loader2, Zap, Trophy, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useHabits, useLogHabit, useCreateHabit, useDeleteHabit } from '@/hooks/use-habits';
import type { Habit } from '@/services/habits-api';

// ---- Habit Streak Display ----
interface HabitStreakProps {
  streak: number;
  longest: number;
}

export function HabitStreak({ streak, longest }: HabitStreakProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-1.5">
        <Flame className="h-4 w-4 text-orange-400" />
        <span className="font-bold tabular-nums">{streak}</span>
        <span className="text-xs text-muted-foreground">current</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Trophy className="h-4 w-4 text-amber-400" />
        <span className="font-bold tabular-nums">{longest}</span>
        <span className="text-xs text-muted-foreground">best</span>
      </div>
    </div>
  );
}

// ---- Habit Heatmap (last 7 weeks of logs) ----
interface HabitHeatmapProps {
  logs: { completedAt: string }[];
}

export function HabitHeatmap({ logs }: HabitHeatmapProps) {
  const today = new Date();
  const cells: { date: Date; completed: boolean }[] = [];

  for (let i = 48; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const completed = logs.some((l) => l.completedAt.slice(0, 10) === key);
    cells.push({ date: d, completed });
  }

  return (
    <div className="grid grid-flow-col gap-1 w-max" style={{ gridTemplateRows: 'repeat(7, minmax(0, 1fr))' }}>
      {cells.map((cell, i) => (
        <div
          key={i}
          title={cell.date.toLocaleDateString()}
          className={cn(
            'h-2.5 w-2.5 rounded-[2px] transition-colors',
            cell.completed ? 'bg-emerald-500' : 'bg-muted/60',
          )}
        />
      ))}
    </div>
  );
}

// ---- Habit Card ----
interface HabitCardProps {
  habit: Habit;
  onLog?: (id: string) => void;
  onDelete?: (id: string) => void;
  index?: number;
}

export function HabitCard({ habit, onLog, onDelete, index = 0 }: HabitCardProps) {
  const isCompletedToday = habit.logs.some(
    (log) => log.completedAt.slice(0, 10) === new Date().toISOString().slice(0, 10),
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.15 }}
      className="group relative flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-150 hover:shadow-md"
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
            style={{ background: `${habit.color}15`, border: `1px solid ${habit.color}30` }}
          >
            <Zap className="h-5 w-5" style={{ color: habit.color }} />
          </div>
          <div>
            <p className="font-semibold text-sm leading-tight">{habit.title}</p>
            <p className="text-xs capitalize text-muted-foreground mt-0.5">{habit.frequency}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onDelete && (
            <button
              onClick={() => onDelete(habit.id)}
              className="hidden rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive group-hover:flex"
              title="Delete habit"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => onLog?.(habit.id)}
            disabled={isCompletedToday}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full transition-all',
              isCompletedToday
                ? 'bg-emerald-500/10 text-emerald-500 cursor-default'
                : 'bg-primary/10 text-primary hover:bg-primary/20',
            )}
            title={isCompletedToday ? 'Done today!' : 'Mark complete'}
          >
            {isCompletedToday ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <Circle className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Streaks */}
      <HabitStreak streak={habit.currentStreak} longest={habit.longestStreak} />

      {/* Progress bar */}
      <div>
        <div className="mb-1 flex justify-between text-xs text-muted-foreground font-medium">
          <span>Completion</span>
          <span>{habit.completionRate.toFixed(0)}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full"
            style={{ background: habit.color }}
            initial={{ width: 0 }}
            animate={{ width: `${habit.completionRate}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Heatmap */}
      <HabitHeatmap logs={habit.logs} />

      {/* Stats footer */}
      <div className="flex justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
        <span>{habit.totalCompletions} completions</span>
        <span>{habit.missedDays} missed</span>
      </div>
    </motion.div>
  );
}

// ---- Habits Grid (full page) ----
export function HabitsGrid() {
  const { data: habits = [], isLoading } = useHabits();
  const logHabit = useLogHabit();
  const createHabit = useCreateHabit();
  const deleteHabit = useDeleteHabit();
  const [showCreate, setShowCreate] = React.useState(false);
  const [form, setForm] = React.useState({
    title: '',
    frequency: 'daily',
    color: '#10b981',
    description: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await createHabit.mutateAsync({
      title: form.title,
      frequency: form.frequency,
      color: form.color,
      description: form.description || undefined,
    });
    setForm({ title: '', frequency: 'daily', color: '#10b981', description: '' });
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Your Habits</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {habits.filter((h) => h.isActive).length} active habits
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-95 transition-opacity"
        >
          <Plus className="h-4 w-4" />
          New Habit
        </button>
      </div>

      {showCreate && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <h3 className="mb-4 text-base font-semibold">Create New Habit</h3>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Habit title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Exercise, Read, Meditate..."
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground transition-all"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Frequency</label>
              <select
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground transition-all"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Color</label>
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="h-10 w-full cursor-pointer rounded-xl border border-border bg-background p-1"
              />
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <button
                type="submit"
                disabled={createHabit.isPending}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60 hover:opacity-95"
              >
                {createHabit.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Create Habit
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-border px-4 py-2 text-sm hover:bg-secondary text-foreground transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : habits.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 py-16 text-center">
          <Flame className="mb-3 h-10 w-10 text-muted-foreground/50" />
          <p className="font-medium">No habits tracked yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Build consistent habits with streaks and heatmaps
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            <Plus className="mr-1 inline h-4 w-4" />
            New Habit
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {habits.map((habit, i) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              index={i}
              onLog={(id) => logHabit.mutate({ id })}
              onDelete={(id) => deleteHabit.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
