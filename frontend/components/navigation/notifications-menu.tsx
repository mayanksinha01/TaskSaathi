'use client';

import { Bell, CalendarClock, CheckCircle2, Sparkles } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const notifications = [
  {
    id: 'n1',
    icon: Sparkles,
    title: 'AI rebalanced your evening',
    detail: 'Interview prep moved to 8:15 PM',
    time: '40m ago',
    tone: 'text-accent',
  },
  {
    id: 'n2',
    icon: CalendarClock,
    title: 'Deadline approaching',
    detail: 'DBMS assignment due in 5h',
    time: '1h ago',
    tone: 'text-amber-500',
  },
  {
    id: 'n3',
    icon: CheckCircle2,
    title: 'Task completed',
    detail: 'Review pull requests',
    time: '2h ago',
    tone: 'text-emerald-500',
  },
];

export function NotificationsMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-accent ring-2 ring-background" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between text-sm font-semibold text-foreground">
          Notifications
          <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] text-accent">3 new</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.map((n) => {
          const Icon = n.icon;
          return (
            <div
              key={n.id}
              className="flex cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-muted/60"
            >
              <span className={cn('mt-0.5', n.tone)}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{n.title}</p>
                <p className="truncate text-xs text-muted-foreground">{n.detail}</p>
              </div>
              <span className="shrink-0 text-[10px] text-muted-foreground">{n.time}</span>
            </div>
          );
        })}
        <DropdownMenuSeparator />
        <button className="w-full rounded-lg px-2.5 py-2 text-center text-xs font-medium text-primary transition-colors hover:bg-primary/10">
          View all notifications
        </button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
