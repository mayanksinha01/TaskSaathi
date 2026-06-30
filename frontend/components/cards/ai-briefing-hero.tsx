'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Flame, Gauge } from 'lucide-react';

import { useDailySchedule } from '@/hooks/use-planner';
import { todayKey } from '@/lib/planner-utils';
import { Button } from '@/components/ui/button';
import { briefing } from '@/mock/dashboard';
import { currentUser, getGreeting } from '@/mock/user';

function Stat({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-lg font-semibold leading-none text-white">{value}</p>
        <p className="mt-1 text-xs text-white/70">{label}</p>
      </div>
    </div>
  );
}

/** Section 1 — large AI briefing hero card. */
export function AiBriefingHero() {
  const [greeting, setGreeting] = React.useState('Good Evening');
  React.useEffect(() => setGreeting(getGreeting()), []);

  const today = React.useMemo(() => todayKey(), []);
  const { data: schedule } = useDailySchedule(today, true);

  const focusMinutes = schedule?.summary.focusMinutes ?? 0;
  const utilization = schedule?.summary.utilization ?? 0;
  
  // Working hours limit = 9 hours (540 mins)
  const freeMinutes = Math.max(0, 540 - focusMinutes);
  const freeHoursStr = `${Math.floor(freeMinutes / 60)}h ${freeMinutes % 60}m`;
  const focusHoursStr = `${(focusMinutes / 60).toFixed(1)}h`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl border border-primary/20 p-6 shadow-lg sm:p-8"
    >
      {/* Gradient background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary via-primary/80 to-accent" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_90%_-10%,rgba(255,255,255,0.25),transparent_60%)]" />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-white/80">
            {greeting}, {currentUser.firstName} <span aria-hidden>👋</span>
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Today&apos;s Summary
          </h2>

          <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
            {briefing.summary.map((item) => (
              <li key={item.label} className="flex items-center gap-2 text-sm text-white/90">
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-xs font-semibold text-white">
                  {item.count}
                </span>
                {item.label}
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <Button className="gap-2 rounded-xl bg-white text-primary shadow-md hover:bg-white/90">
              Start My Day
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid w-full max-w-sm grid-cols-1 gap-3 sm:grid-cols-3 lg:w-auto lg:grid-cols-1">
          <Stat icon={Clock} label="Workload (focus)" value={focusHoursStr} />
          <Stat icon={Gauge} label="Schedule Utilization" value={`${utilization}%`} />
          <Stat icon={Flame} label="Available Free Time" value={freeHoursStr} />
        </div>
      </div>
    </motion.section>
  );
}
