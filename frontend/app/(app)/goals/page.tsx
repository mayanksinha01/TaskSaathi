'use client';

import { Target } from 'lucide-react';
import { GoalsGrid } from '@/components/goals/goals-grid';

export default function GoalsPage() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Target className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Goals</h1>
          <p className="text-sm text-muted-foreground">
            Track long-term and short-term goals with milestones.
          </p>
        </div>
      </div>
      <GoalsGrid />
    </div>
  );
}
