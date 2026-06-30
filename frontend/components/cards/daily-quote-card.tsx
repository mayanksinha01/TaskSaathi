'use client';

import * as React from 'react';
import { Quote, RefreshCw } from 'lucide-react';

import { dailyQuotes } from '@/mock/dashboard';

/** Section 12 — AI-generated daily motivational quote. */
export function DailyQuoteCard({ index = 0 }: { index?: number }) {
  // Deterministic initial pick (avoids hydration mismatch); user can shuffle.
  const [i, setI] = React.useState(index % dailyQuotes.length);
  const quote = dailyQuotes[i] ?? dailyQuotes[0]!;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-accent/20 p-6 shadow-sm">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-accent/15 via-primary/10 to-transparent" />
      <Quote className="h-7 w-7 text-accent/60" />
      <blockquote className="mt-3 text-base font-medium leading-relaxed text-foreground">
        “{quote.quote}”
      </blockquote>
      <div className="mt-4 flex items-center justify-between">
        <cite className="text-sm not-italic text-muted-foreground">— {quote.author}</cite>
        <button
          type="button"
          aria-label="New quote"
          onClick={() => setI((prev) => (prev + 1) % dailyQuotes.length)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
