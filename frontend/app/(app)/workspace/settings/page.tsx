'use client';

import { useState, useEffect } from 'react';
import { Save, Loader2, Trash2, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useWorkspaces, useUpdateWorkspace, useDeleteWorkspace } from '@/hooks/use-workspace';
import Link from 'next/link';

export default function WorkspaceSettingsPage() {
  const { data: workspaces = [], isLoading } = useWorkspaces();
  const currentWs = workspaces[0] ?? null;

  const updateMutation = useUpdateWorkspace(currentWs?.id ?? '');
  const deleteMutation = useDeleteWorkspace();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saved, setSaved] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    if (currentWs) {
      setName(currentWs.name);
      setDescription(currentWs.description ?? '');
    }
  }, [currentWs]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWs) return;
    await updateMutation.mutateAsync({ name, description });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = async () => {
    if (!currentWs || !deleteConfirm) return;
    await deleteMutation.mutateAsync(currentWs.id);
    window.location.href = '/workspace';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
      </div>
    );
  }

  if (!currentWs) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center space-y-4">
        <p className="text-zinc-400">No workspace selected.</p>
        <Button asChild variant="outline"><Link href="/workspace">Back to Workspace</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Workspace Settings</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage your workspace configuration and preferences.
          </p>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/workspace">← Back</Link>
        </Button>
      </div>

      {/* General Settings */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">General</CardTitle>
            <CardDescription>Update your workspace name and description.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ws-name">Workspace Name</Label>
                <Input
                  id="ws-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Team"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ws-desc">Description</Label>
                <Textarea
                  id="ws-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is this workspace for?"
                  rows={3}
                  className="resize-none"
                />
              </div>
              <div className="space-y-2">
                <Label>Workspace Slug</Label>
                <Input value={currentWs.slug} readOnly className="opacity-60 font-mono text-sm" />
                <p className="text-xs text-zinc-400">Slug is set automatically and cannot be changed.</p>
              </div>
              <div className="flex items-center gap-3">
                <Button type="submit" disabled={updateMutation.isPending} className="gap-2">
                  {updateMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {saved ? 'Saved!' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* Danger Zone */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="border-red-200 dark:border-red-900">
          <CardHeader>
            <CardTitle className="text-base text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Danger Zone
            </CardTitle>
            <CardDescription>
              Destructive actions that cannot be undone.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900">
              <div>
                <p className="text-sm font-medium text-red-700 dark:text-red-400">Delete Workspace</p>
                <p className="text-xs text-red-500 dark:text-red-500 mt-0.5">
                  This will permanently delete &quot;{currentWs.name}&quot; and all its data.
                </p>
              </div>
              <Button
                variant="destructive"
                size="sm"
                className="gap-2"
                onClick={() => {
                  if (!deleteConfirm) {
                    setDeleteConfirm(true);
                    setTimeout(() => setDeleteConfirm(false), 5000);
                  } else {
                    handleDelete();
                  }
                }}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                {deleteConfirm ? 'Confirm Delete' : 'Delete'}
              </Button>
            </div>
            {deleteConfirm && (
              <p className="text-xs text-red-500 animate-pulse text-center">
                Click &quot;Confirm Delete&quot; again to permanently delete this workspace.
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
