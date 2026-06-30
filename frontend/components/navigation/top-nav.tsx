'use client';

import { Menu, PanelRightClose, PanelRightOpen, Plus } from 'lucide-react';

import { Greeting } from '@/components/navigation/greeting';
import { NotificationsMenu } from '@/components/navigation/notifications-menu';
import { ProfileDropdown } from '@/components/navigation/profile-dropdown';
import { SearchBar } from '@/components/navigation/search-bar';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Button } from '@/components/ui/button';
import { useUiStore } from '@/store/ui-store';

/** Sticky top navigation bar for the app shell. */
export function TopNav() {
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen);
  const setQuickCaptureOpen = useUiStore((s) => s.setQuickCaptureOpen);
  const quickCaptureOpen = useUiStore((s) => s.quickCaptureOpen);
  const chatOpen = useUiStore((s) => s.chatOpen);
  const toggleChat = useUiStore((s) => s.toggleChat);

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Mobile menu */}
        <button
          type="button"
          aria-label="Open navigation"
          onClick={() => setMobileNavOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Greeting />

        <div className="ml-auto hidden flex-1 justify-center px-4 lg:flex">
          <SearchBar className="w-full max-w-md" />
        </div>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <Button
            onClick={() => setQuickCaptureOpen(!quickCaptureOpen)}
            className="hidden gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-white shadow-sm shadow-primary/20 hover:opacity-90 sm:flex"
          >
            <Plus className="h-4 w-4" />
            Quick Capture
          </Button>

          <NotificationsMenu />
          <ThemeToggle />

          <button
            type="button"
            aria-label={chatOpen ? 'Hide AI assistant' : 'Show AI assistant'}
            onClick={toggleChat}
            className="hidden h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground xl:flex"
          >
            {chatOpen ? <PanelRightClose className="h-5 w-5" /> : <PanelRightOpen className="h-5 w-5" />}
          </button>

          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
