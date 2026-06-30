'use client';

import { Flame } from 'lucide-react';
import { HabitsGrid } from '@/components/habits/habit-card';

export default function HabitsPage() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-400">
          <Flame className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Habits</h1>
          <p className="text-sm text-muted-foreground">
            Build consistent habits with streaks, progress, and steady coaching.
          </p>
        </div>
      </div>
      <HabitsGrid />
    </div>
  );
}
