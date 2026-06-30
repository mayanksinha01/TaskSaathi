'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { PanelLeftClose, PanelLeftOpen, Sparkles } from 'lucide-react';

import { SidebarNav } from '@/components/layout/sidebar-nav';
import { useAuth } from '@/context/auth-context';
import { useUiStore } from '@/store/ui-store';
import { cn } from '@/lib/utils';

/** Desktop sidebar — collapsible icon rail with smooth width animation. */
export function Sidebar() {
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggle = useUiStore((s) => s.toggleSidebar);
  const { user } = useAuth();
  const initials = user?.name ? user.name.slice(0, 2).toUpperCase() : 'PR';

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 76 : 264 }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border/80 bg-card/70 backdrop-blur-xl md:flex"
    >
      {/* Brand */}
      <div className={cn('flex h-16 items-center gap-2 px-4', collapsed && 'justify-center px-0')}>
        <Link href="/home" className="flex items-center gap-2 overflow-hidden rounded-xl px-1 py-1 transition-colors hover:bg-muted/60">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-sm shadow-primary/20">
            <Sparkles className="h-5 w-5" />
          </span>
          {!collapsed && (
            <span className="whitespace-nowrap text-lg font-semibold tracking-tight">
              TaskSaathi
            </span>
          )}
        </Link>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto px-3 py-2">
        <SidebarNav collapsed={collapsed} />
      </div>

      {/* Footer: user + collapse toggle */}
      <div className={cn('border-t border-border p-3', collapsed && 'flex flex-col items-center')}>
        <div className={cn('mb-2 flex items-center gap-3 rounded-xl px-2 py-2', collapsed && 'px-0')}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-xs font-semibold text-white shadow-sm">
            {initials}
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.name || 'TaskSaathi User'}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email || 'user@tasksaathi.ai'}</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </motion.aside>
  );
}
