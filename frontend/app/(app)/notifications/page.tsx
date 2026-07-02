'use client';

import * as React from 'react';
import {
  Bell,
  CheckCircle2,
  Calendar,
  Mail,
  Sparkles,
  AlertCircle,
  Loader2,
  Eye,
} from 'lucide-react';

import { useNotifications, useMarkNotificationsRead } from '@/hooks/use-integrations';
import { formatDistanceToNow } from '@/utils/format';

export default function NotificationsPage() {
  const { data: notifications, isLoading, refetch } = useNotifications(false);
  const markRead = useMarkNotificationsRead();

  const [activeTab, setActiveTab] = React.useState<'all' | 'unread' | 'recommendation' | 'alert'>('all');

  const handleMarkAllRead = () => {
    if (!notifications) return;
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length === 0) return;

    markRead.mutate(unreadIds, {
      onSuccess: () => refetch(),
    });
  };

  const handleMarkSingleRead = (id: string) => {
    markRead.mutate([id], {
      onSuccess: () => refetch(),
    });
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    calendar: <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
    email: <Mail className="h-4 w-4 text-red-600 dark:text-red-400" />,
    recommendation: <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />,
    alert: <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />,
  };

  const categoryBackgrounds: Record<string, string> = {
    calendar: 'bg-blue-50 dark:bg-blue-950/20',
    email: 'bg-red-50 dark:bg-red-950/20',
    recommendation: 'bg-indigo-50 dark:bg-indigo-950/20',
    alert: 'bg-amber-50 dark:bg-amber-950/20',
  };

  const filteredNotifs = React.useMemo(() => {
    if (!notifications) return [];
    if (activeTab === 'all') return notifications;
    if (activeTab === 'unread') return notifications.filter((n) => !n.read);
    return notifications.filter((n) => n.category === activeTab);
  }, [notifications, activeTab]);

  const unreadCount = notifications?.filter((n) => !n.read).length ?? 0;

  if (isLoading) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 md:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Bell className="h-8 w-8 text-primary" /> Notifications
            {unreadCount > 0 && (
              <span className="ml-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white">
                {unreadCount} new
              </span>
            )}
          </h1>
          <p className="text-sm text-muted-foreground">
            System alerts, integrations logs, and smart AI planner suggestions.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            disabled={markRead.isPending}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-input bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50"
          >
            <Eye className="h-4 w-4 text-muted-foreground" /> Mark all read
          </button>
        )}
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-border text-sm font-medium">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'all' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setActiveTab('unread')}
          className={`px-4 py-2.5 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'unread' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Unread
          {unreadCount > 0 && (
            <span className="rounded-full bg-muted-foreground/15 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {unreadCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('recommendation')}
          className={`px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'recommendation' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Suggestions & AI
        </button>
        <button
          onClick={() => setActiveTab('alert')}
          className={`px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'alert' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          System Alerts
        </button>
      </div>

      {/* Notifications List Card */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="divide-y divide-border">
          {filteredNotifs.length > 0 ? (
            filteredNotifs.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start gap-4 p-5 hover:bg-muted/30 transition-all ${
                  !notif.read ? 'bg-primary/[0.015] border-l-2 border-l-primary' : 'pl-[22px]'
                }`}
              >
                {/* Category Icon */}
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${categoryBackgrounds[notif.category] || 'bg-muted'}`}>
                  {categoryIcons[notif.category] || <Bell className="h-4.5 w-4.5 text-muted-foreground" />}
                </span>

                {/* Message Details */}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="font-semibold text-sm text-foreground">{notif.title}</h4>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed pr-6">{notif.message}</p>
                </div>

                {/* Read Actions */}
                {!notif.read && (
                  <button
                    onClick={() => handleMarkSingleRead(notif.id)}
                    className="text-muted-foreground hover:text-primary hover:bg-primary/5 p-1.5 rounded-lg transition-colors shrink-0"
                    title="Dismiss"
                  >
                    <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-16">
              <Bell className="h-10 w-10 text-muted-foreground/60 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground font-semibold">Clean inbox!</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                You have no notifications or suggestions in this section.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
