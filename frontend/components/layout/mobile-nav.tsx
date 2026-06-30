'use client';

import { Sparkles } from 'lucide-react';

import { SidebarNav } from '@/components/layout/sidebar-nav';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useUiStore } from '@/store/ui-store';

/** Mobile navigation drawer (slides in from the left). */
export function MobileNav() {
  const open = useUiStore((s) => s.mobileNavOpen);
  const setOpen = useUiStore((s) => s.setMobileNavOpen);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="left" className="w-72 border-r border-border/80 bg-card/95 backdrop-blur-xl">
        <div className="mb-6 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </span>
          <SheetTitle>TaskSaathi</SheetTitle>
        </div>
        <SidebarNav onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
