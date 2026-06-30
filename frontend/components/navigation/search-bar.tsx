'use client';

import { Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/** Top-nav search field (visual only in Phase 2). */
export function SearchBar({ className }: { className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        placeholder="Search or ask anything…"
        aria-label="Search"
        className="h-10 rounded-xl border-border/60 bg-muted/50 pl-9 pr-12 shadow-none"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 select-none items-center gap-1 rounded border border-border bg-background px-1.5 font-mono text-[10px] text-muted-foreground sm:flex">
        ⌘K
      </kbd>
    </div>
  );
}
