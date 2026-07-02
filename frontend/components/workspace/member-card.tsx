'use client';

import { Shield, Crown, Users, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PresenceIndicator } from '@/components/workspace/presence-indicator';
import type { WorkspaceMember } from '@/services/workspace-api';
import { cn } from '@/lib/utils';

interface MemberCardProps {
  member: WorkspaceMember;
  status?: 'online' | 'away' | 'offline';
  isCurrentUser?: boolean;
  canManage?: boolean;
  onRoleChange?: (userId: string, role: string) => void;
  onRemove?: (userId: string) => void;
}

const roleIcons = {
  owner: Crown,
  admin: Shield,
  member: Users,
  guest: Eye,
};

const roleBadgeStyles: Record<string, string> = {
  owner: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  admin: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  member: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  guest: 'bg-zinc-50 text-zinc-400 dark:bg-zinc-900 dark:text-zinc-500',
};

const ROLES = ['admin', 'member', 'guest'] as const;

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function MemberCard({
  member,
  status = 'offline',
  isCurrentUser = false,
  canManage = false,
  onRoleChange,
  onRemove,
}: MemberCardProps) {
  const RoleIcon = roleIcons[member.role] ?? Users;

  return (
    <div className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors group">
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold">
          {getInitials(member.displayName)}
        </div>
        <PresenceIndicator
          status={status}
          size="sm"
          className="absolute -bottom-0.5 -right-0.5 ring-2 ring-white dark:ring-zinc-900"
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
          {member.displayName}
          {isCurrentUser && (
            <span className="ml-1.5 text-xs text-zinc-400">(you)</span>
          )}
        </p>
        {member.email && (
          <p className="text-xs text-zinc-400 truncate">{member.email}</p>
        )}
      </div>

      {/* Role badge */}
      <Badge
        className={cn(
          'text-xs font-medium flex items-center gap-1 border-0',
          roleBadgeStyles[member.role] ?? roleBadgeStyles.member,
        )}
      >
        <RoleIcon className="h-3 w-3" />
        {member.role}
      </Badge>

      {/* Actions */}
      {canManage && !isCurrentUser && member.role !== 'owner' && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <span className="sr-only">Member actions</span>
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 16 16">
                <circle cx="8" cy="3" r="1.5" />
                <circle cx="8" cy="8" r="1.5" />
                <circle cx="8" cy="13" r="1.5" />
              </svg>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {ROLES.filter((r) => r !== member.role).map((role) => (
              <DropdownMenuItem
                key={role}
                onClick={() => onRoleChange?.(member.userId ?? member.id, role)}
              >
                Make {role}
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem
              className="text-red-600 dark:text-red-400"
              onClick={() => onRemove?.(member.userId ?? member.id)}
            >
              Remove from workspace
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
