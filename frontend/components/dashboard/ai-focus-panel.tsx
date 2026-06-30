'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Target } from 'lucide-react';
import { SectionCard } from '@/components/common/section-card';
import type { FocusRecommendation } from '@/services/priorities-api';

interface AiFocusPanelProps {
  recommendations: FocusRecommendation[];
  index?: number;
}

export function AiFocusPanel({ recommendations, index }: AiFocusPanelProps) {
  return (
    <SectionCard
      index={index}
      title="AI Focus Recommendations"
      description="Smart guidance on what to target next"
      icon={Sparkles}
      className="border-accent/30 bg-gradient-to-br from-accent/10 to-transparent"
    >
      <div className="space-y-3.5">
        {recommendations.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">
            No focus tasks suggested. Keep updating your backlog! 🚀
          </p>
        ) : (
          recommendations.map((rec, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.08 }}
              key={rec.taskId}
              className="group flex flex-col justify-between gap-3 rounded-xl border border-border/50 bg-background/50 p-4 transition-all hover:bg-background/80 md:flex-row md:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-accent/10 text-accent group-hover:scale-105 transition-transform">
                    <Target className="h-3 w-3" />
                  </span>
                  <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {rec.taskTitle}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed pl-7">
                  {rec.reason}
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pl-7 md:pl-0">
                {/* Score Badges */}
                <div className="flex gap-2 text-[10px] font-medium">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">
                    P: {Math.round(rec.priorityScore)}
                  </span>
                  <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-red-500">
                    Risk: {Math.round(rec.riskScore)}%
                  </span>
                </div>
                
                {/* View Details Link */}
                <Link
                  href={`/tasks/${rec.taskId}`}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
                  title="View Task Details"
                >
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </SectionCard>
  );
}
