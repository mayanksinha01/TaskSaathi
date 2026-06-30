'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Plus, Target, Loader2 } from 'lucide-react';
import { useGoals, useCreateGoal, useDeleteGoal } from '@/hooks/use-goals';
import { GoalCard } from '@/components/goals/goal-card';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  { value: 'personal', label: 'Personal', color: '#6366f1' },
  { value: 'career', label: 'Career', color: '#8b5cf6' },
  { value: 'fitness', label: 'Fitness', color: '#10b981' },
  { value: 'learning', label: 'Learning', color: '#3b82f6' },
  { value: 'financial', label: 'Financial', color: '#f59e0b' },
  { value: 'health', label: 'Health', color: '#ef4444' },
  { value: 'other', label: 'Other', color: '#64748b' },
];

const FILTER_STATUSES = ['all', 'active', 'achieved', 'paused'];

export function GoalsGrid() {
  const [filter, setFilter] = React.useState('all');
  const [showCreate, setShowCreate] = React.useState(false);
  const [form, setForm] = React.useState({
    title: '',
    category: 'personal',
    targetValue: 100,
    priority: 'medium',
    targetDate: '',
    description: '',
  });

  const { data: goals = [], isLoading } = useGoals(filter === 'all' ? undefined : filter);
  const createGoal = useCreateGoal();
  const deleteGoal = useDeleteGoal();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await createGoal.mutateAsync({
      title: form.title,
      category: form.category,
      targetValue: form.targetValue,
      priority: form.priority,
      targetDate: form.targetDate || undefined,
      description: form.description || undefined,
      color: CATEGORIES.find((c) => c.value === form.category)?.color ?? '#6366f1',
    });
    setForm({ title: '', category: 'personal', targetValue: 100, priority: 'medium', targetDate: '', description: '' });
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {FILTER_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn(
                'rounded-full px-3 py-1 text-sm capitalize transition-colors',
                filter === s
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80',
              )}
            >
              {s}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Goal
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-primary/30 bg-card/80 p-6 backdrop-blur"
        >
          <h3 className="mb-4 text-base font-semibold">Create New Goal</h3>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-muted-foreground">Title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Learn React, Run 5k, Save $1000..."
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Target Value</label>
              <input
                type="number"
                value={form.targetValue}
                onChange={(e) => setForm({ ...form, targetValue: Number(e.target.value) })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                min={1}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Target Date</label>
              <input
                type="date"
                value={form.targetDate}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-muted-foreground">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm resize-none"
                placeholder="What do you want to achieve?"
              />
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <button
                type="submit"
                disabled={createGoal.isPending}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
              >
                {createGoal.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Create Goal
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-border px-4 py-2 text-sm hover:bg-muted"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Goals grid */}
      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 py-16 text-center">
          <Target className="mb-3 h-10 w-10 text-muted-foreground/50" />
          <p className="font-medium">No goals yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Create your first goal to get started</p>
          <button
            onClick={() => setShowCreate(true)}
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            <Plus className="mr-1 inline h-4 w-4" />
            New Goal
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal, i) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              index={i}
              onDelete={(id) => deleteGoal.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
