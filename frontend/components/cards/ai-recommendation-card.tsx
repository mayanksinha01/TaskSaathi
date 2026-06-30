'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Sparkles, X } from 'lucide-react';

import { SectionCard } from '@/components/common/section-card';
import { Button } from '@/components/ui/button';
import { recommendation } from '@/mock/dashboard';

/** Section 2 — AI recommendation with accept / customize / dismiss. */
export function AiRecommendationCard({ index }: { index?: number }) {
  const [state, setState] = React.useState<'open' | 'accepted' | 'dismissed'>('open');

  return (
    <SectionCard
      index={index}
      title="AI Recommendation"
      icon={Sparkles}
      className="border-accent/30 bg-gradient-to-br from-accent/10 to-transparent"
      action={
        <span className="rounded-full bg-accent/15 px-2.5 py-1 text-xs font-medium text-accent">
          New
        </span>
      }
    >
      <AnimatePresence mode="wait">
        {state === 'open' && (
          <motion.div
            key="open"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <p className="text-sm leading-relaxed text-foreground/90">
              &ldquo;I noticed your <strong>DBMS assignment</strong> has only 2 hours of work
              completed. I recommend postponing <strong>Interview Preparation</strong> until 8 PM.&rdquo;
            </p>

            {/* Probability uplift */}
            <div className="mt-4 rounded-xl border border-border/60 bg-background/40 p-3">
              <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>Completion probability</span>
                <span className="font-medium text-emerald-500">
                  +{recommendation.probabilityAfter - recommendation.probabilityBefore}%
                </span>
              </div>
              <div className="relative h-2 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary to-accent"
                  initial={{ width: `${recommendation.probabilityBefore}%` }}
                  animate={{ width: `${recommendation.probabilityAfter}%` }}
                  transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-xs">
                <span className="text-muted-foreground">{recommendation.probabilityBefore}%</span>
                <span className="font-semibold text-foreground">{recommendation.probabilityAfter}%</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" className="gap-1.5 rounded-lg" onClick={() => setState('accepted')}>
                <Check className="h-4 w-4" /> Accept Plan
              </Button>
              <Button size="sm" variant="outline" className="rounded-lg">
                Customize Plan
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="gap-1.5 rounded-lg text-muted-foreground"
                onClick={() => setState('dismissed')}
              >
                <X className="h-4 w-4" /> Dismiss
              </Button>
            </div>
          </motion.div>
        )}

        {state !== 'open' && (
          <motion.div
            key="resolved"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 py-2 text-sm"
          >
            {state === 'accepted' ? (
              <>
                <Check className="h-4 w-4 text-emerald-500" />
                <span className="text-foreground">Plan accepted — your evening is rebalanced.</span>
              </>
            ) : (
              <span className="text-muted-foreground">Recommendation dismissed.</span>
            )}
            <button
              className="ml-auto text-xs text-primary hover:underline"
              onClick={() => setState('open')}
            >
              Undo
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionCard>
  );
}
