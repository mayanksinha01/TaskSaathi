import { Badge } from '@/components/ui/badge';
import type { Priority } from '@/types/domain';

const map: Record<Priority, { label: string; variant: 'secondary' | 'default' | 'warning' | 'danger' }> = {
  low: { label: 'Low', variant: 'secondary' },
  medium: { label: 'Medium', variant: 'default' },
  high: { label: 'High', variant: 'warning' },
  urgent: { label: 'Urgent', variant: 'danger' },
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { label, variant } = map[priority];
  return <Badge variant={variant}>{label}</Badge>;
}

/** Tailwind classes for a priority accent (used for the left task rails). */
export const priorityAccent: Record<Priority, string> = {
  low: 'bg-slate-400',
  medium: 'bg-primary',
  high: 'bg-amber-500',
  urgent: 'bg-red-500',
};
