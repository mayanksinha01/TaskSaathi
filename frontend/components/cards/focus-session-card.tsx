'use client';

import * as React from 'react';
import { Pause, Play, Timer } from 'lucide-react';

import { CircularProgress } from '@/components/common/circular-progress';
import { SectionCard } from '@/components/common/section-card';
import { Button } from '@/components/ui/button';
import { focusSession } from '@/mock/dashboard';
import { cn } from '@/lib/utils';

const TOTAL = focusSession.totalMinutes * 60;

function format(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Section 8 — Pomodoro focus session card with a live timer. */
export function FocusSessionCard({ index }: { index?: number }) {
  const [secondsLeft, setSecondsLeft] = React.useState(focusSession.remainingMinutes * 60);
  const [running, setRunning] = React.useState(false);

  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const elapsedPct = ((TOTAL - secondsLeft) / TOTAL) * 100;

  return (
    <SectionCard
      index={index}
      title="Focus Session"
      icon={Timer}
      action={
        <span className="text-xs text-muted-foreground">
          {focusSession.completedPomodoros}/{focusSession.targetPomodoros} pomodoros
        </span>
      }
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <CircularProgress value={elapsedPct} colorClassName="text-primary" size={120}>
          <span className="text-2xl font-bold tabular-nums">{format(secondsLeft)}</span>
          <span className="text-[11px] text-muted-foreground">{running ? 'focusing' : 'paused'}</span>
        </CircularProgress>

        <div className="flex-1 space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">Current task</p>
            <p className="text-sm font-medium">{focusSession.currentTask}</p>
          </div>

          {/* Pomodoro dots */}
          <div className="flex gap-1.5">
            {Array.from({ length: focusSession.targetPomodoros }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  'h-2 flex-1 rounded-full',
                  i < focusSession.completedPomodoros ? 'bg-primary' : 'bg-muted',
                )}
              />
            ))}
          </div>

          <Button
            onClick={() => setRunning((r) => !r)}
            className="w-full gap-2 rounded-xl"
            variant={running ? 'outline' : 'default'}
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? 'Pause' : 'Start Focus'}
          </Button>
        </div>
      </div>

      <p className="mt-4 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2.5 text-xs text-muted-foreground">
        <span className="font-medium text-primary">AI:</span> {focusSession.motivation}
      </p>
    </SectionCard>
  );
}
