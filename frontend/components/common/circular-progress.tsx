'use client';

import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';

interface CircularProgressProps {
  /** 0-100. */
  value: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  /** Tailwind text color class for the arc (via currentColor). */
  colorClassName?: string;
  trackClassName?: string;
  children?: React.ReactNode;
}

/** Animated circular progress ring driven by an SVG stroke-dashoffset. */
export function CircularProgress({
  value,
  size = 132,
  strokeWidth = 10,
  className,
  colorClassName = 'text-primary',
  trackClassName = 'text-muted/40',
  children,
}: CircularProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className={trackClassName}
          stroke="currentColor"
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className={colorClassName}
          stroke="currentColor"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  );
}
