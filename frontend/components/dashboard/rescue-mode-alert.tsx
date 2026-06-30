'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertOctagon, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RescueModeAlertProps {
  active: boolean;
  actions: string[];
  onRecalculate?: () => void;
  isRecalculating?: boolean;
}

export function RescueModeAlert({
  active,
  actions,
  onRecalculate,
  isRecalculating = false,
}: RescueModeAlertProps) {
  if (!active) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0, y: -20 }}
        animate={{ opacity: 1, height: 'auto', y: 0 }}
        exit={{ opacity: 0, height: 0, y: -20 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full overflow-hidden"
      >
        <div className="relative mb-5 rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-600/5 to-transparent p-5 backdrop-blur-md sm:p-6">
          <div className="absolute right-4 top-4 opacity-15">
            <ShieldAlert className="h-24 w-24 text-red-500" />
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/20 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                <AlertOctagon className="h-6 w-6 animate-pulse" />
              </span>
              <div>
                <h3 className="text-base font-bold text-red-600 dark:text-red-400">
                  Rescue Mode Activated
                </h3>
                <p className="mt-1 text-sm text-red-600/90 dark:text-red-400/90 max-w-2xl">
                  Your schedule contains colliding deadlines or workload exceeding daily working capacity.
                  AI has compiled key rescue steps to restore balance:
                </p>

                <ul className="mt-4 space-y-2.5">
                  {actions.map((act, i) => (
                    <motion.li
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      key={i}
                      className="flex items-start gap-2 text-xs font-medium text-red-700 dark:text-red-300"
                    >
                      <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
                      <span>{act}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>

            {onRecalculate && (
              <Button
                variant="destructive"
                size="sm"
                className="self-start gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-[0_4px_12px_rgba(239,68,68,0.3)] transition-all hover:scale-[1.02]"
                onClick={onRecalculate}
                disabled={isRecalculating}
              >
                <Sparkles className="h-4 w-4" />
                {isRecalculating ? 'Re-evaluating...' : 'Recalculate'}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
