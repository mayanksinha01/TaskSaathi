'use client';

import * as React from 'react';
import { FileText, Mic, History, ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { SectionCard } from '@/components/common/section-card';
import { useExtractionHistory } from '@/hooks/use-intelligence';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

// ---- 1. Recent Imports Widget ----
export function RecentImportsWidget({ index }: { index?: number }) {
  const { data: history = [] } = useExtractionHistory();
  const docImports = history.filter((item) => item.sourceType === 'document').slice(0, 3);

  return (
    <SectionCard
      index={index}
      title="Recent OCR Imports"
      description="Documents parsed and reviewed"
      icon={FileText}
    >
      <div className="space-y-2">
        {docImports.length === 0 ? (
          <div className="text-center py-6 text-xs text-muted-foreground">
            No scanned documents yet.
          </div>
        ) : (
          docImports.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-border/50 bg-card/20 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold truncate text-foreground">{item.filename}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {item.extractedData?.subject || 'General'} • {item.extractedData?.priority || 'medium'}
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="text-[9px] text-emerald-500 bg-emerald-500/5 capitalize">
                {item.status}
              </Badge>
            </div>
          ))
        )}
        <div className="pt-2">
          <Link
            href="/intelligence?mode=ocr"
            className="flex items-center justify-center gap-1.5 w-full text-xs font-semibold text-primary hover:text-primary/80 transition-colors py-1.5 border border-primary/20 hover:border-primary/40 rounded-xl"
          >
            Import Document
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </SectionCard>
  );
}

// ---- 2. Recent Voice Notes Widget ----
export function RecentVoiceNotesWidget({ index }: { index?: number }) {
  const { data: history = [] } = useExtractionHistory();
  const voiceNotes = history.filter((item) => item.sourceType === 'voice').slice(0, 3);

  return (
    <SectionCard
      index={index}
      title="Recent Voice Notes"
      description="Transcribed reminders & memos"
      icon={Mic}
    >
      <div className="space-y-2">
        {voiceNotes.length === 0 ? (
          <div className="text-center py-6 text-xs text-muted-foreground">
            No recorded voice notes yet.
          </div>
        ) : (
          voiceNotes.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-border/50 bg-card/20 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500">
                  <Mic className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold truncate text-foreground">{item.filename}</p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {item.extractedData?.taskTitle || 'Voice Task'}
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="text-[9px] text-purple-500 bg-purple-500/5 capitalize">
                {item.status}
              </Badge>
            </div>
          ))
        )}
        <div className="pt-2">
          <Link
            href="/intelligence?mode=voice"
            className="flex items-center justify-center gap-1.5 w-full text-xs font-semibold text-primary hover:text-primary/80 transition-colors py-1.5 border border-primary/20 hover:border-primary/40 rounded-xl"
          >
            Record Voice Note
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </SectionCard>
  );
}

// ---- 3. OCR History Widget ----
export function OCRHistoryWidget({ index }: { index?: number }) {
  const { data: history = [] } = useExtractionHistory();
  const total = history.length;
  const ocrCount = history.filter((item) => item.sourceType === 'document').length;
  const voiceCount = history.filter((item) => item.sourceType === 'voice').length;

  return (
    <SectionCard
      index={index}
      title="Intelligence Runs"
      description="Summary of pipeline executions"
      icon={History}
    >
      <div className="grid grid-cols-3 gap-3 text-center py-2">
        <div className="bg-card/30 border border-border/40 rounded-xl p-2">
          <p className="text-xl font-extrabold tracking-tight">{total}</p>
          <p className="text-[9px] text-muted-foreground uppercase font-bold mt-0.5">Total</p>
        </div>
        <div className="bg-card/30 border border-border/40 rounded-xl p-2">
          <p className="text-xl font-extrabold tracking-tight text-emerald-500">{ocrCount}</p>
          <p className="text-[9px] text-muted-foreground uppercase font-bold mt-0.5">OCR Files</p>
        </div>
        <div className="bg-card/30 border border-border/40 rounded-xl p-2">
          <p className="text-xl font-extrabold tracking-tight text-purple-500">{voiceCount}</p>
          <p className="text-[9px] text-muted-foreground uppercase font-bold mt-0.5">Voice Notes</p>
        </div>
      </div>
    </SectionCard>
  );
}

// ---- 4. Extraction Success Rate Widget ----
export function SuccessRateWidget({ index }: { index?: number }) {
  const { data: history = [] } = useExtractionHistory();
  
  const successRate = React.useMemo(() => {
    if (history.length === 0) return 100;
    const successes = history.filter((item) => item.status === 'success').length;
    return (successes / history.length) * 100;
  }, [history]);

  // Circular gauge config
  const radius = 32;
  const strokeWidth = 6;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (successRate / 100) * circumference;

  return (
    <SectionCard
      index={index}
      title="Extraction Accuracy"
      description="Parsing success rate metrics"
      icon={Sparkles}
    >
      <div className="flex items-center justify-around gap-4 py-2">
        {/* SVG Circular Ring */}
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
          <svg className="h-full w-full -rotate-90 transform">
            <circle
              cx="48"
              cy="48"
              r={radius}
              className="stroke-muted/40 fill-none"
              strokeWidth={strokeWidth}
            />
            <motion.circle
              cx="48"
              cy="48"
              r={radius}
              className="stroke-primary fill-none"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-xl font-bold tracking-tight">{Math.round(successRate)}%</span>
            <span className="text-[8px] uppercase font-bold text-muted-foreground">Accuracy</span>
          </div>
        </div>

        <div className="space-y-2 text-xs flex-1">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-muted-foreground">Success: {history.filter(h => h.status === 'success').length}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <span className="text-muted-foreground">Errors: {history.filter(h => h.status === 'failed').length}</span>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
