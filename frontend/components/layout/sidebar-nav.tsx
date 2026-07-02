'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { navItems } from '@/components/navigation/nav-items';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface SidebarNavProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

/** Shared navigation list used by both the desktop sidebar and mobile drawer. */
export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <TooltipProvider delayDuration={0}>
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          const link = (
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150',
                active
                  ? 'bg-secondary text-foreground'
                  : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
                collapsed && 'justify-center px-0',
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-4 -translate-y-1/2 rounded-r-full bg-primary" style={{ width: 3 }} />
              )}
              <Icon className={cn('h-4 w-4 shrink-0 transition-colors', active && 'text-primary')} />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {!collapsed && !item.ready && (
                <span className="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-[9px] text-muted-foreground font-semibold">
                  Soon
                </span>
              )}
            </Link>
          );

          if (!collapsed) return <div key={item.href}>{link}</div>;

          return (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>{link}</TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          );
        })}
      </nav>
    </TooltipProvider>
  );
}
