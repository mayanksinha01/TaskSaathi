'use client';

import { useState } from 'react';
import { Users, Settings, Plus, Loader2, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useWorkspaces, useWorkspaceMembers, useCreateWorkspace, useInviteMember, useUpdateMemberRole, useRemoveMember } from '@/hooks/use-workspace';
import { useActivityFeed } from '@/hooks/use-chat';
import { MemberCard } from '@/components/workspace/member-card';
import { InviteDialog } from '@/components/workspace/invite-dialog';
import { ActivityItem } from '@/components/workspace/activity-item';
import { WorkspaceSwitcher } from '@/components/workspace/workspace-switcher';
import type { Workspace } from '@/services/workspace-api';

export default function WorkspacePage() {
  const { data: workspaces = [], isLoading: wsLoading } = useWorkspaces();
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const currentWs = activeWorkspace ?? workspaces[0] ?? null;

  const { data: members = [], isLoading: membersLoading } = useWorkspaceMembers(currentWs?.id ?? '');
  const { data: activityFeed = [], isLoading: activityLoading } = useActivityFeed(currentWs?.id, undefined);

  const inviteMutation = useInviteMember(currentWs?.id ?? '');
  const roleMutation = useUpdateMemberRole(currentWs?.id ?? '');
  const removeMutation = useRemoveMember(currentWs?.id ?? '');

  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const handleInvite = async (email: string, role: string) => {
    if (!currentWs) return;
    const invite = await inviteMutation.mutateAsync({ email, role });
    // Copy token to clipboard
    const token = invite.token;
    await navigator.clipboard.writeText(token).catch(() => {});
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 3000);
  };

  if (wsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Workspace</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage your team, members, and workspace settings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {currentWs && (
            <InviteDialog
              workspaceId={currentWs.id}
              onInvite={handleInvite}
            />
          )}
          <Button variant="outline" size="sm" asChild>
            <Link href="/workspace/settings">
              <Settings className="h-4 w-4 mr-1.5" />
              Settings
            </Link>
          </Button>
        </div>
      </div>

      {/* Workspace Switcher */}
      <div className="max-w-xs">
        <WorkspaceSwitcher
          activeWorkspaceId={currentWs?.id}
          onSwitch={setActiveWorkspace}
        />
      </div>

      {workspaces.length === 0 ? (
        <EmptyWorkspaceState />
      ) : currentWs ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column — workspace info + members */}
          <div className="lg:col-span-2 space-y-6">
            {/* Workspace Card */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-lg font-bold">
                      {(currentWs.name[0] ?? '?').toUpperCase()}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{currentWs.name}</CardTitle>
                      {currentWs.description && (
                        <CardDescription className="mt-0.5">{currentWs.description}</CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
                    <span className="flex items-center gap-1.5">
                      <Users className="h-4 w-4" />
                      {members.length} {members.length === 1 ? 'member' : 'members'}
                    </span>
                    <Badge variant="outline" className="font-mono text-xs">
                      /{currentWs.slug}
                    </Badge>
                  </div>
                  {copiedToken && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 rounded-md px-3 py-2">
                      <Check className="h-3.5 w-3.5" />
                      Invite token copied to clipboard!
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Members list */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Members</CardTitle>
                    <InviteDialog
                      workspaceId={currentWs.id}
                      onInvite={handleInvite}
                      trigger={
                        <Button variant="ghost" size="sm" className="gap-1.5 h-7">
                          <Plus className="h-3.5 w-3.5" />
                          Invite
                        </Button>
                      }
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-0.5">
                  {membersLoading ? (
                    <div className="flex justify-center py-6">
                      <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
                    </div>
                  ) : members.length === 0 ? (
                    <p className="text-sm text-zinc-400 text-center py-4">No members yet.</p>
                  ) : (
                    members.map((member) => (
                      <MemberCard
                        key={member.id}
                        member={member}
                        canManage={true}
                        onRoleChange={(userId, role) =>
                          roleMutation.mutate({ userId, role })
                        }
                        onRemove={(userId) => removeMutation.mutate(userId)}
                      />
                    ))
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right column — Activity */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="h-fit">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Recent Activity</CardTitle>
                  <Button variant="ghost" size="sm" asChild className="h-7 text-xs">
                    <Link href="/activity">View all</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="px-4">
                {activityLoading ? (
                  <div className="flex justify-center py-6">
                    <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
                  </div>
                ) : activityFeed.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-4">No activity yet.</p>
                ) : (
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {activityFeed.slice(0, 8).map((log) => (
                      <ActivityItem key={log.id} log={log} />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      ) : null}
    </div>
  );
}

function EmptyWorkspaceState() {
  const createMutation = useCreateWorkspace();
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    try {
      await createMutation.mutateAsync({ name: 'My Workspace', ownerName: 'Me' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center min-h-[40vh] text-center space-y-4"
    >
      <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-950 dark:to-indigo-950 flex items-center justify-center">
        <Users className="h-8 w-8 text-violet-500" />
      </div>
      <div>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">No workspaces yet</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs">
          Create your first workspace to start collaborating with your team.
        </p>
      </div>
      <Button onClick={handleCreate} disabled={loading} className="gap-2">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
        Create Workspace
      </Button>
    </motion.div>
  );
}
