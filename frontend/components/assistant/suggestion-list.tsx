'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, Clock, Lightbulb, TrendingUp, type LucideIcon } from 'lucide-react';

import { ACTION_PROMPTS } from '@/components/assistant/action-prompts';
import { Skeleton } from '@/components/ui/skeleton';
import { useSuggestions } from '@/hooks/use-assistant';
import type { SuggestionCard } from '@/types/assistant';
import { cn } from '@/lib/utils';

const typeMeta: Record<string, { icon: LucideIcon; tone: string }> = {
  deadline: { icon: Clock, tone: 'text-amber-500 bg-amber-500/10' },
  risk: { icon: AlertTriangle, tone: 'text-red-500 bg-red-500/10' },
  tip: { icon: Lightbulb, tone: 'text-blue-500 bg-blue-500/10' },
  insight: { icon: TrendingUp, tone: 'text-emerald-500 bg-emerald-500/10' },
};

export function SuggestionList({ onSelect }: { onSelect: (prompt: string) => void }) {
  const { data, isLoading } = useSuggestions();

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
    );
  }

  const suggestions = data?.suggestions ?? [];
  if (suggestions.length === 0) return null;

  const handleSelect = (s: SuggestionCard) => {
    onSelect(s.actionType ? ACTION_PROMPTS[s.actionType] : s.message);
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {suggestions.map((s, i) => {
        const meta = typeMeta[s.type] ?? typeMeta.tip!;
        const Icon = meta.icon;
        return (
          <motion.button
            key={s.id}
            type="button"
            onClick={() => handleSelect(s)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-start gap-3 rounded-xl border border-border/60 bg-card/60 p-3.5 text-left shadow-sm backdrop-blur transition-colors hover:border-primary/40 hover:bg-card"
          >
            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', meta.tone)}>
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">{s.title}</p>
              <p className="text-xs text-muted-foreground">{s.message}</p>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
