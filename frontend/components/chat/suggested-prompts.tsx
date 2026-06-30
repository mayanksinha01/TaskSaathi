'use client';

import { suggestedPrompts } from '@/mock/chat';

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

/** Quick-start prompt chips shown above the composer. */
export function SuggestedPrompts({ onSelect }: SuggestedPromptsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {suggestedPrompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onSelect(prompt)}
          className="rounded-full border border-border/70 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
