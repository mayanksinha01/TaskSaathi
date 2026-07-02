'use client';

import Link from 'next/link';
import { Bell, Calendar, Mail, Sparkles, AlertCircle, Loader2 } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useNotifications, useMarkNotificationsRead } from '@/hooks/use-integrations';
import { formatDistanceToNow } from '@/utils/format';
import { cn } from '@/lib/utils';

export function NotificationsMenu() {
  const { data: notifications, isLoading, refetch } = useNotifications(true); // Fetch unread only
  const markRead = useMarkNotificationsRead();

  const handleMarkRead = (id: string) => {
    markRead.mutate([id], {
      onSuccess: () => refetch(),
    });
  };

  const unreadCount = notifications?.length ?? 0;

  const categoryIcons: Record<string, React.ElementType> = {
    calendar: Calendar,
    email: Mail,
    recommendation: Sparkles,
    alert: AlertCircle,
  };

  const categoryTones: Record<string, string> = {
    calendar: 'text-blue-500',
    email: 'text-red-500',
    recommendation: 'text-indigo-500',
    alert: 'text-amber-500',
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-background animate-pulse" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-2">
        <DropdownMenuLabel className="flex items-center justify-between text-sm font-semibold text-foreground px-2 py-1.5">
          Notifications
          {unreadCount > 0 ? (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary font-semibold">
              {unreadCount} new
            </span>
          ) : (
            <span className="text-[10px] font-medium text-muted-foreground">0 new</span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="my-1" />
        
        {isLoading ? (
          <div className="flex items-center justify-center py-6 text-xs text-muted-foreground gap-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            Loading...
          </div>
        ) : notifications && notifications.length > 0 ? (
          <div className="max-h-64 overflow-y-auto space-y-1 py-1">
            {notifications.map((n) => {
              const Icon = categoryIcons[n.category] || Bell;
              const tone = categoryTones[n.category] || 'text-muted-foreground';
              return (
                <div
                  key={n.id}
                  onClick={() => handleMarkRead(n.id)}
                  className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/65 cursor-pointer"
                  title="Click to dismiss"
                >
                  <span className={cn('mt-0.5 shrink-0 p-1 rounded-md bg-muted/60', tone)}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-foreground leading-tight truncate">{n.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 leading-normal line-clamp-2">{n.message}</p>
                  </div>
                  <span className="shrink-0 text-[9px] text-muted-foreground whitespace-nowrap ml-1">
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: false })}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-xs text-muted-foreground">
            No unread alerts
          </div>
        )}
        
        <DropdownMenuSeparator className="my-1" />
        <Link href="/notifications" className="block w-full">
          <button className="w-full rounded-lg py-2 text-center text-xs font-semibold text-primary transition-colors hover:bg-primary/5">
            View all notifications
          </button>
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
