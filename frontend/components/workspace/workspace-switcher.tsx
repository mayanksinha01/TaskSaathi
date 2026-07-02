'use client';

import { useState } from 'react';
import { ChevronDown, Plus, Check, Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWorkspaces, useCreateWorkspace } from '@/hooks/use-workspace';
import type { Workspace } from '@/services/workspace-api';

interface WorkspaceSwitcherProps {
  activeWorkspaceId?: string;
  onSwitch?: (workspace: Workspace) => void;
}

function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function WorkspaceSwitcher({ activeWorkspaceId, onSwitch }: WorkspaceSwitcherProps) {
  const { data: workspaces = [], isLoading } = useWorkspaces();
  const createMutation = useCreateWorkspace();
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const active = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const ws = await createMutation.mutateAsync({ name: newName.trim(), description: newDesc.trim() || undefined });
    setCreateOpen(false);
    setNewName('');
    setNewDesc('');
    onSwitch?.(ws);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="h-9 w-full justify-between px-2 font-normal text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <div className="flex items-center gap-2 min-w-0">
              {active ? (
                <>
                  <div className="h-6 w-6 rounded bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                    {getInitials(active.name)}
                  </div>
                  <span className="truncate text-zinc-700 dark:text-zinc-200">{active.name}</span>
                </>
              ) : (
                <>
                  <Users className="h-4 w-4 text-zinc-400" />
                  <span className="text-zinc-400">Select workspace</span>
                </>
              )}
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400 flex-shrink-0 ml-1" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel className="text-xs text-zinc-400 font-normal">Your Workspaces</DropdownMenuLabel>

          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
            </div>
          ) : workspaces.length === 0 ? (
            <div className="py-4 text-center text-xs text-zinc-400">No workspaces yet</div>
          ) : (
            workspaces.map((ws) => (
              <DropdownMenuItem
                key={ws.id}
                onClick={() => onSwitch?.(ws)}
                className="gap-2 cursor-pointer"
              >
                <div className="h-5 w-5 rounded bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0">
                  {getInitials(ws.name)}
                </div>
                <span className="flex-1 truncate">{ws.name}</span>
                {ws.id === active?.id && (
                  <Check className="h-3.5 w-3.5 text-violet-500 flex-shrink-0" />
                )}
              </DropdownMenuItem>
            ))
          )}

          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setCreateOpen(true)} className="gap-2 cursor-pointer">
            <Plus className="h-4 w-4 text-zinc-400" />
            <span>Create workspace</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Create workspace dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Workspace</DialogTitle>
            <DialogDescription>
              Start a new collaborative space for your team.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ws-name">Workspace Name</Label>
              <Input
                id="ws-name"
                placeholder="e.g. Product Team"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ws-desc">Description (optional)</Label>
              <Input
                id="ws-desc"
                placeholder="What is this workspace for?"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} className="gap-2">
                {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
