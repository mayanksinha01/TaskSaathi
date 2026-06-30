'use client';

import * as React from 'react';
import { motion } from 'framer-motion';

import { AiChatPanel } from '@/components/chat/ai-chat-panel';
import { MobileNav } from '@/components/layout/mobile-nav';
import { Sidebar } from '@/components/layout/sidebar';
import { QuickCapture } from '@/components/common/quick-capture';
import { TopNav } from '@/components/navigation/top-nav';
import { useUiStore } from '@/store/ui-store';

/** Top-level application shell: sidebar + top nav + content + AI chat rail. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const chatOpen = useUiStore((s) => s.chatOpen);

  return (
    <div className="relative flex min-h-screen bg-background">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(40%_35%_at_15%_0%,hsl(var(--primary)/0.10),transparent_60%),radial-gradient(32%_28%_at_100%_10%,hsl(var(--accent)/0.08),transparent_55%)]"
      />

      <Sidebar />
      <MobileNav />

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav />
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      {/* AI chat rail (desktop / xl only) */}
      <motion.aside
        initial={false}
        animate={{ width: chatOpen ? 380 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 34 }}
        className="sticky top-0 hidden h-screen shrink-0 overflow-hidden border-l border-border/80 bg-card/70 backdrop-blur-xl xl:block"
      >
        <div className="h-full w-[380px]">
          <AiChatPanel />
        </div>
      </motion.aside>

      <QuickCapture />
    </div>
  );
}
