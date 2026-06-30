'use client';

import { CreditCard, LogOut, Settings, User } from 'lucide-react';
import Link from 'next/link';

import { Avatar } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/context/auth-context';

export function ProfileDropdown() {
  const { user, logout } = useAuth();
  const initials = user?.name ? user.name.slice(0, 2).toUpperCase() : 'PR';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open profile menu"
          className="rounded-full outline-none ring-offset-background transition-all duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar
            fallback={initials}
            src={user?.avatarUrl || ''}
            alt={user?.name || 'User'}
            className="h-10 w-10"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex items-center gap-3 py-2">
          <Avatar fallback={initials} src={user?.avatarUrl || ''} alt={user?.name || 'User'} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{user?.name || 'TaskSaathi User'}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email || 'user@tasksaathi.ai'}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile" className="flex items-center gap-2 cursor-pointer w-full">
            <User className="h-4 w-4" /> Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings" className="flex items-center gap-2 cursor-pointer w-full">
            <Settings className="h-4 w-4" /> Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <CreditCard className="h-4 w-4" /> Billing
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={logout} className="text-red-500 focus:text-red-500 cursor-pointer">
          <LogOut className="h-4 w-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
