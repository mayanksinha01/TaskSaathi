'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Flame, Target, Trophy } from 'lucide-react';
import { SectionCard } from '@/components/common/section-card';

interface MomentumMeterProps {
  momentumScore: number;
  productivityScore: number;
  streak: number;
  index?: number;
}

export function MomentumMeter({
  momentumScore,
  productivityScore,
  streak,
  index,
}: MomentumMeterProps) {
  // Circular gauge config
  const radius = 36;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (momentumScore / 100) * circumference;

  return (
    <SectionCard
      index={index}
      title="Streak & Momentum"
      description="Focus metrics and daily gains"
      icon={Flame}
      bodyClassName="flex flex-col items-center justify-center py-4"
    >
      <div className="flex w-full flex-col items-center gap-6 sm:flex-row sm:justify-around lg:flex-col xl:flex-row">
        {/* SVG Circular Ring */}
        <div className="relative flex h-28 w-28 items-center justify-center">
          <svg className="h-full w-full -rotate-90 transform">
            {/* Background Circle */}
            <circle
              cx="56"
              cy="56"
              r={radius}
              className="stroke-muted/40 fill-none"
              strokeWidth={strokeWidth}
            />
            {/* Active Progress Segment */}
            <motion.circle
              cx="56"
              cy="56"
              r={radius}
              className="stroke-primary fill-none"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tracking-tight">{Math.round(momentumScore)}</span>
            <span className="text-[10px] uppercase font-semibold text-muted-foreground">Momentum</span>
          </div>
        </div>

        {/* Supporting Statistics */}
        <div className="flex flex-col gap-3.5 w-full max-w-[160px] sm:max-w-none">
          {/* Streak Indicator */}
          <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card/40 p-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
              <Trophy className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold leading-none">{streak} Days</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Active Streak</p>
            </div>
          </div>

          {/* Productivity Percentage */}
          <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card/40 p-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
              <Target className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold leading-none">{Math.round(productivityScore)}%</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Today&apos;s Progress</p>
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
