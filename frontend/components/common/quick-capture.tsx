'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CheckSquare, Flame, Image, Mic, Plus, Target, Users, type LucideIcon } from 'lucide-react';

import { useRouter } from 'next/navigation';
import { useTaskUiStore } from '@/store/task-ui-store';
import { useUiStore } from '@/store/ui-store';
import { cn } from '@/lib/utils';

const actions: { label: string; icon: LucideIcon; tone: string }[] = [
  { label: 'Task', icon: CheckSquare, tone: 'from-blue-500 to-blue-600' },
  { label: 'Voice', icon: Mic, tone: 'from-fuchsia-500 to-purple-600' },
  { label: 'Screenshot', icon: Image, tone: 'from-emerald-500 to-teal-600' },
  { label: 'Goal', icon: Target, tone: 'from-amber-500 to-orange-600' },
  { label: 'Habit', icon: Flame, tone: 'from-rose-500 to-red-600' },
  { label: 'Meeting', icon: Users, tone: 'from-cyan-500 to-sky-600' },
];

/** Floating quick-capture button with an expandable radial-ish menu. */
export function QuickCapture() {
  const router = useRouter();
  const open = useUiStore((s) => s.quickCaptureOpen);
  const setOpen = useUiStore((s) => s.setQuickCaptureOpen);
  const openCreateTask = useTaskUiStore((s) => s.openCreate);

  const handleAction = (label: string) => {
    setOpen(false);
    if (label === 'Task') {
      openCreateTask();
    } else if (label === 'Voice') {
      router.push('/intelligence?mode=voice');
    } else if (label === 'Screenshot') {
      router.push('/intelligence?mode=ocr');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            className="flex flex-col items-end gap-2.5"
            initial="closed"
            animate="open"
            exit="closed"
            variants={{ open: { transition: { staggerChildren: 0.04 } }, closed: {} }}
          >
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <motion.button
                  key={action.label}
                  type="button"
                  onClick={() => handleAction(action.label)}
                  variants={{
                    open: { opacity: 1, y: 0, scale: 1 },
                    closed: { opacity: 0, y: 12, scale: 0.9 },
                  }}
                  className="group flex items-center gap-2.5"
                >
                  <span className="rounded-lg bg-card/90 px-2.5 py-1 text-xs font-medium shadow-md backdrop-blur-md">
                    {action.label}
                  </span>
                  <span
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-lg transition-transform group-hover:scale-110',
                      action.tone,
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Quick capture"
        aria-expanded={open}
        whileTap={{ scale: 0.92 }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white shadow-xl shadow-primary/30"
      >
        <motion.span animate={{ rotate: open ? 45 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
          <Plus className="h-6 w-6" />
        </motion.span>
      </motion.button>
    </div>
  );
}
