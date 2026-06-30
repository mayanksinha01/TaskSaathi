'use client';

import * as React from 'react';
import { Sparkles, type LucideIcon } from 'lucide-react';
import { EmptyState as CommonEmptyState } from '@/components/common/empty-state';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon = Sparkles, title, description, action }: EmptyStateProps) {
  return (
    <CommonEmptyState
      icon={icon}
      title={title}
      description={description}
      action={action}
      className="border-dashed border-border/60 min-h-[300px]"
    />
  );
}
