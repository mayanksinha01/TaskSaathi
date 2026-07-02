'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Calendar,
  CheckCircle2,
  RefreshCw,
  Mail,
  HardDrive,
  Link2,
  Unlink,
  Clock,
  Loader2,
  Sparkles,
} from 'lucide-react';

import {
  useIntegrationsDashboard,
  useConnectGoogle,
  useDisconnectGoogle,
  useSyncCalendar,
  useSyncGmail,
} from '@/hooks/use-integrations';
import { formatDistanceToNow } from '@/utils/format';

export default function IntegrationsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthCode = searchParams.get('code');

  const { data: dashboard, isLoading, refetch } = useIntegrationsDashboard();
  const connectGoogle = useConnectGoogle();
  const disconnectGoogle = useDisconnectGoogle();
  const syncCalendar = useSyncCalendar();
  const syncGmail = useSyncGmail();

  const [syncingCalendar, setSyncingCalendar] = React.useState(false);
  const [syncingGmail, setSyncingGmail] = React.useState(false);
  const [calendarSyncResult, setCalendarSyncResult] = React.useState<{
    importedMeetings: number;
    exportedPlannerEvents: number;
  } | null>(null);
  const [gmailSyncResult, setGmailSyncResult] = React.useState<{
    tasksCreated: { id: string; title: string; category: string }[];
    itemsScanned: number;
  } | null>(null);

  // Handle OAuth Redirect Code
  React.useEffect(() => {
    if (oauthCode) {
      // Clear query parameters in URL
      router.replace('/integrations');
      // Execute OAuth connection
      connectGoogle.mutate(oauthCode, {
        onSuccess: () => {
          refetch();
        },
      });
    }
  }, [oauthCode, router, connectGoogle, refetch]);

  const handleConnectGoogle = () => {
    // In production, this redirects to Google OAuth Consent screen.
    // For local dev/demo, we redirect to callback with a mock authorization code.
    // To simulate connection locally without a live client ID:
    const mockAuthCode = `4/0AdQt8qi${Math.random().toString(36).substring(2, 10)}`;
    window.location.href = `/integrations?code=${mockAuthCode}`;
  };

  const handleDisconnect = () => {
    if (confirm('Are you sure you want to disconnect your Google Account? This will pause all sync and automation rules.')) {
      disconnectGoogle.mutate(undefined, {
        onSuccess: () => refetch(),
      });
    }
  };

  const handleSyncCalendar = () => {
    setSyncingCalendar(true);
    setCalendarSyncResult(null);
    syncCalendar.mutate('both', {
      onSuccess: (data) => {
        setCalendarSyncResult({
          importedMeetings: data.importedMeetings,
          exportedPlannerEvents: data.exportedPlannerEvents,
        });
        setSyncingCalendar(false);
        refetch();
      },
      onError: () => {
        setSyncingCalendar(false);
      },
    });
  };

  const handleSyncGmail = () => {
    setSyncingGmail(true);
    setGmailSyncResult(null);
    syncGmail.mutate(undefined, {
      onSuccess: (data) => {
        setGmailSyncResult({
          tasksCreated: data.tasksCreated,
          itemsScanned: data.itemsScanned,
        });
        setSyncingGmail(false);
        refetch();
      },
      onError: () => {
        setSyncingGmail(false);
      },
    });
  };

  const googleAccount = dashboard?.connectedAccounts.find((a) => a.provider === 'google');
  const isGoogleConnected = googleAccount?.status === 'connected';

  if (isLoading || connectGoogle.isPending) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading integrations dashboard...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 md:p-8">
      {/* Top Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Integrations</h1>
          <p className="text-sm text-muted-foreground">
            Synchronize TaskSaathi with external productivity services and calendar platforms.
          </p>
        </div>
      </div>

      {/* Integration Connections Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Google Calendar */}
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400">
                <Calendar className="h-6 w-6" />
              </span>
              {isGoogleConnected ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  Not Connected
                </span>
              )}
            </div>
            <h3 className="text-lg font-semibold text-foreground">Google Calendar</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Sync calendar schedules directly to your planner. Supports conflict resolution and automatic Deep Focus suggestion blocks.
            </p>
            {isGoogleConnected && (
              <div className="mt-4 rounded-lg bg-muted/50 p-2.5 text-xs">
                <p className="font-medium text-foreground truncate">{googleAccount.accountEmail}</p>
                <p className="text-muted-foreground mt-1">
                  Last Sync:{' '}
                  {googleAccount.lastSyncedAt
                    ? formatDistanceToNow(new Date(googleAccount.lastSyncedAt), { addSuffix: true })
                    : 'Never'}
                </p>
              </div>
            )}
          </div>
          <div className="mt-6 flex gap-2">
            {isGoogleConnected ? (
              <>
                <button
                  onClick={handleSyncCalendar}
                  disabled={syncingCalendar}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-medium text-white transition-all hover:opacity-90 disabled:opacity-50"
                >
                  {syncingCalendar ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  Sync Calendar
                </button>
                <button
                  onClick={handleDisconnect}
                  className="flex items-center justify-center rounded-xl border border-input bg-background p-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  title="Disconnect Google Account"
                >
                  <Unlink className="h-4 w-4" />
                </button>
              </>
            ) : (
              <button
                onClick={handleConnectGoogle}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2.5 text-xs font-medium text-white transition-all hover:opacity-90"
              >
                <Link2 className="h-3.5 w-3.5" /> Connect Google Account
              </button>
            )}
          </div>
        </div>

        {/* Gmail Scanner */}
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
                <Mail className="h-6 w-6" />
              </span>
              {isGoogleConnected ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  Inactive
                </span>
              )}
            </div>
            <h3 className="text-lg font-semibold text-foreground">Gmail Task Scanner</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Intelligent email heuristic scanner. Identifies deadlines, career updates, and tasks from your unread mail to generate draft todo lists automatically.
            </p>
          </div>
          <div className="mt-6">
            {isGoogleConnected ? (
              <button
                onClick={handleSyncGmail}
                disabled={syncingGmail}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2.5 text-xs font-medium text-white transition-all hover:opacity-90 disabled:opacity-50"
              >
                {syncingGmail ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Scan Unread Emails
              </button>
            ) : (
              <button
                disabled
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-muted px-3 py-2.5 text-xs font-medium text-muted-foreground cursor-not-allowed"
              >
                Connect Google Account First
              </button>
            )}
          </div>
        </div>

        {/* Google Drive Linker */}
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-950/30 dark:text-orange-400">
                <HardDrive className="h-6 w-6" />
              </span>
              {isGoogleConnected ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  Inactive
                </span>
              )}
            </div>
            <h3 className="text-lg font-semibold text-foreground">Google Drive Linker</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Task attachment database. Securely upload document briefs, voice notes, and images directly to task files. Files are linked with cloud URLs.
            </p>
          </div>
          <div className="mt-6">
            <button
              disabled
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-muted px-3 py-2.5 text-xs font-medium text-muted-foreground"
            >
              Managed Automatically
            </button>
          </div>
        </div>
      </div>

      {/* Sync Overlays / Alerts */}
      {calendarSyncResult && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 text-sm dark:border-emerald-950/30">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-900 dark:text-emerald-400">Google Calendar Sync Success</p>
              <p className="text-xs text-emerald-700 mt-1 dark:text-emerald-500">
                Successfully imported <strong>{calendarSyncResult.importedMeetings}</strong> new calendar meetings and mapped <strong>{calendarSyncResult.exportedPlannerEvents}</strong> planner tasks to external Google Calendar blocks.
              </p>
            </div>
          </div>
        </div>
      )}

      {gmailSyncResult && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 text-sm dark:border-emerald-950/30">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-900 dark:text-emerald-400">Gmail Scan Complete</p>
              <p className="text-xs text-emerald-700 mt-1 dark:text-emerald-500">
                Scanned {gmailSyncResult.itemsScanned} recent unread emails. Auto-created{' '}
                <strong>{gmailSyncResult.tasksCreated.length}</strong> new task items:
              </p>
              {gmailSyncResult.tasksCreated.length > 0 ? (
                <ul className="mt-2 list-disc pl-5 text-xs text-emerald-800 dark:text-emerald-500 space-y-1">
                  {gmailSyncResult.tasksCreated.map((t) => (
                    <li key={t.id}>
                      <span className="font-medium">{t.title}</span> (Category:{' '}
                      <span className="capitalize">{t.category}</span>)
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-1">No actionable work items found in your mailbox.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sync Execution History Log */}
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border p-6">
          <h2 className="text-lg font-semibold text-foreground">Sync History & Logs</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Historical trace of calendar sync operations, authentication changes, and background scans.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                <th className="px-6 py-3">Account Provider</th>
                <th className="px-6 py-3">Process Execution</th>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Sync Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {dashboard?.syncHistory && dashboard.syncHistory.length > 0 ? (
                dashboard.syncHistory.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/40 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground capitalize">{log.provider}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 capitalize text-xs">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        {log.syncType === 'oauth'
                          ? 'Account link'
                          : log.syncType === 'disconnect'
                            ? 'Disconnect'
                            : `${log.syncType} sync`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(log.syncedAt), { addSuffix: true })}
                    </td>
                    <td className="px-6 py-4">
                      {log.status === 'success' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                          Success
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950/20 dark:text-red-400">
                          Failed
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {log.status === 'success' ? (
                        <span>
                          Synced <strong>{log.itemsSynced}</strong> items
                        </span>
                      ) : (
                        <span className="text-red-500 font-medium">{log.errorMessage || 'Unknown Error'}</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-muted-foreground">
                    No synchronization events found. Connect your account and perform a sync to see logs.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
