'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

interface SectionCardProps {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Stagger entrance order. */
  index?: number;
  children: React.ReactNode;
}

/**
 * Glassmorphism card shell used by every AI Home section. Provides the
 * rounded-2xl surface, backdrop blur, soft shadow, optional header, and a
 * fade-up entrance animation.
 */
export function SectionCard({
  title,
  description,
  icon: Icon,
  action,
  className,
  bodyClassName,
  index = 0,
  children,
}: SectionCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut', delay: Math.min(index * 0.05, 0.4) }}
      className={cn(
        'rounded-2xl border border-border/70 bg-card/70 shadow-[0_8px_30px_rgba(15,23,42,0.04)] backdrop-blur-xl',
        'transition-shadow hover:shadow-md',
        className,
      )}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 px-5 pt-5">
          <div className="flex min-w-0 items-center gap-2.5">
            {Icon && (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary shadow-sm">
                <Icon className="h-4 w-4" />
              </span>
            )}
            <div className="min-w-0">
              {title && <h2 className="truncate text-sm font-semibold">{title}</h2>}
              {description && (
                <p className="truncate text-xs text-muted-foreground">{description}</p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={cn('p-5', bodyClassName)}>{children}</div>
    </motion.section>
  );
}
