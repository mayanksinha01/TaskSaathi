'use client';

import { cn } from '@/lib/utils';

interface PresenceIndicatorProps {
  status: 'online' | 'away' | 'offline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'h-2 w-2',
  md: 'h-2.5 w-2.5',
  lg: 'h-3 w-3',
};

const statusStyles = {
  online: 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]',
  away: 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.5)]',
  offline: 'bg-zinc-400',
};

export function PresenceIndicator({ status, size = 'md', className }: PresenceIndicatorProps) {
  return (
    <span
      className={cn(
        'inline-block rounded-full flex-shrink-0 transition-colors duration-300',
        sizeMap[size],
        statusStyles[status],
        className,
      )}
      title={status}
      aria-label={`Status: ${status}`}
    />
  );
}
