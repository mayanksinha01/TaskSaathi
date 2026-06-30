'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, type LucideIcon } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';

interface ComingSoonProps {
  title: string;
  icon: LucideIcon;
  description?: string;
  phase?: string;
}

/** Polished empty state for routes that are not currently in use. */
export function ComingSoon({ title, icon: Icon, description }: ComingSoonProps) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="max-w-md rounded-2xl border border-border/70 bg-card/60 p-10 text-center shadow-sm backdrop-blur-xl"
      >
        <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 text-primary">
          <Icon className="h-7 w-7" />
        </span>
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {description ?? 'This workspace is ready for your next step. Head back to your home view to keep moving.'}
        </p>
        <div className="mt-6">
          <Button asChild variant="outline" className="gap-2 rounded-xl">
            <Link href="/home">
              <ArrowLeft className="h-4 w-4" /> Back to AI Home
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
