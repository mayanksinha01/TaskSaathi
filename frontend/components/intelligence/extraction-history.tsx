'use client';

import * as React from 'react';
import { Trash2, FileText, Mic, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { useExtractionHistory, useDeleteHistory } from '@/hooks/use-intelligence';
import type { HistoryItem } from '@/services/intelligence-api';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

interface ExtractionHistoryProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSelectResult?: (result: { extracted: any; rawText?: string; transcript?: string }) => void;
}

export function ExtractionHistory({ onSelectResult }: ExtractionHistoryProps) {
  const { data: history = [], isLoading, isError, refetch } = useExtractionHistory();
  const deleteHistory = useDeleteHistory();

  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return 'Recently';
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleRowClick = (item: HistoryItem) => {
    if (!onSelectResult || item.status === 'failed') return;
    if (item.sourceType === 'document') {
      onSelectResult({
        extracted: item.extractedData,
        rawText: `Successfully extracted from document: ${item.filename}\n\nTitle: ${item.extractedData?.title}\nSubject: ${item.extractedData?.subject}\nPriority: ${item.extractedData?.priority}`,
      });
    } else {
      onSelectResult({
        extracted: {
          title: item.extractedData?.taskTitle || 'Voice Note Task',
          subject: item.extractedData?.category || 'General',
          deadline: item.extractedData?.dueDate,
          priority: item.extractedData?.priority || 'medium',
          estimatedDuration: item.extractedData?.duration || 30,
          suggestedSubtasks: [],
          description: `Extracted from voice note transcript.`,
        },
        transcript: item.extractedData?.transcript || 'Audio note processed successfully.',
      });
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-card/40 border-border backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Extraction Logs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="bg-card/40 border-border backdrop-blur-md p-6 text-center">
        <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
        <p className="text-sm font-semibold">Could not load history</p>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-3">
          Retry
        </Button>
      </Card>
    );
  }

  if (history.length === 0) {
    return (
      <Card className="bg-card/40 border-border backdrop-blur-md p-6 text-center">
        <Clock className="h-8 w-8 text-muted-foreground/60 mx-auto mb-2" />
        <p className="text-sm font-semibold text-muted-foreground">No extraction logs yet</p>
        <p className="text-xs text-muted-foreground/75 mt-1">
          Upload documents or record voice notes to see them here.
        </p>
      </Card>
    );
  }

  return (
    <Card className="bg-card/40 border-border backdrop-blur-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center justify-between">
          <span>Extraction Logs</span>
          <Badge variant="outline" className="rounded-full px-2 text-[10px]">
            {history.length} runs
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-2 pb-2">
        <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
          {history.map((item) => (
            <div
              key={item.id}
              onClick={() => handleRowClick(item)}
              className={`flex items-center gap-3 rounded-xl border border-border/40 p-2.5 transition-colors cursor-pointer text-xs ${
                item.status === 'failed'
                  ? 'hover:bg-red-500/5 bg-red-500/5 border-red-500/10'
                  : 'hover:bg-muted/50 bg-card/10'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  item.sourceType === 'voice'
                    ? 'bg-purple-500/10 text-purple-500'
                    : 'bg-emerald-500/10 text-emerald-500'
                }`}
              >
                {item.sourceType === 'voice' ? (
                  <Mic className="h-4 w-4" />
                ) : (
                  <FileText className="h-4 w-4" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-foreground">{item.filename}</p>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                  <span>{formatDateTime(item.createdAt)}</span>
                  <span>•</span>
                  {item.status === 'success' ? (
                    <span className="text-emerald-500 flex items-center gap-0.5">
                      <CheckCircle className="h-3 w-3" /> Success
                    </span>
                  ) : (
                    <span className="text-red-500 flex items-center gap-0.5">
                      <AlertCircle className="h-3 w-3" /> Failed
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteHistory.mutate(item.id);
                }}
                disabled={deleteHistory.isPending}
                className="text-muted-foreground hover:text-red-500 p-1.5 rounded-lg hover:bg-muted transition-colors shrink-0"
                aria-label="Delete history log"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
