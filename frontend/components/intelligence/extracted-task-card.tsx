'use client';

import * as React from 'react';
import { Calendar, Clock, Sparkles, CheckCircle2, ChevronRight, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TaskImportDialog } from '@/components/intelligence/task-import-dialog';
import type { ExtractedTask } from '@/services/intelligence-api';

interface ExtractedTaskCardProps {
  task: ExtractedTask;
  rawText?: string;
  onImportComplete?: () => void;
}

export function ExtractedTaskCard({ task, rawText, onImportComplete }: ExtractedTaskCardProps) {
  const [importDialogOpen, setImportDialogOpen] = React.useState(false);
  const [showRawText, setShowRawText] = React.useState(false);

  const formatDate = (isoString?: string) => {
    if (!isoString) return 'No due date';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return 'No due date';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getPriorityColor = (p?: string) => {
    switch (p) {
      case 'urgent':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'high':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'medium':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <Card className="bg-card/40 border-border backdrop-blur-md overflow-hidden relative">
      <CardHeader className="pb-3 border-b border-border/50">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <Badge className="rounded-full bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 capitalize font-semibold">
                {task.subject || 'General'}
              </Badge>
              <Badge className={`rounded-full capitalize ${getPriorityColor(task.priority)}`}>
                {task.priority} Priority
              </Badge>
            </div>
            <CardTitle className="text-lg font-semibold truncate mt-1">
              {task.title}
            </CardTitle>
          </div>

          <Button
            onClick={() => setImportDialogOpen(true)}
            className="rounded-xl px-4 py-2 gap-2 text-xs font-semibold"
          >
            <Sparkles className="h-4 w-4 text-white" />
            Review & Import
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4 text-sm">
        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-4 bg-muted/30 border border-border/50 rounded-2xl p-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Calendar className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Deadline
              </p>
              <p className="font-semibold text-xs mt-0.5">{formatDate(task.deadline)}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Clock className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Duration
              </p>
              <p className="font-semibold text-xs mt-0.5">{task.estimatedDuration} minutes</p>
            </div>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-muted-foreground">Description</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {task.description}
            </p>
          </div>
        )}

        {/* Suggested Subtasks */}
        {task.suggestedSubtasks && task.suggestedSubtasks.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-muted-foreground">Suggested Subtasks</h4>
            <div className="space-y-1.5">
              {task.suggestedSubtasks.map((sub, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground/60 shrink-0" />
                  <span>{sub}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Raw Text Toggle */}
        {rawText && (
          <div className="border-t border-border/50 pt-3 mt-4">
            <button
              type="button"
              onClick={() => setShowRawText(!showRawText)}
              className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider"
            >
              <FileText className="h-3.5 w-3.5" />
              {showRawText ? 'Hide extracted text' : 'Show extracted text'}
              <ChevronRight className={`h-3 w-3 transition-transform ${showRawText ? 'rotate-90' : ''}`} />
            </button>
            {showRawText && (
              <pre className="mt-2.5 p-3 rounded-xl bg-muted/60 border border-border/50 font-mono text-[10px] leading-relaxed text-muted-foreground overflow-x-auto whitespace-pre-wrap max-h-40">
                {rawText}
              </pre>
            )}
          </div>
        )}
      </CardContent>

      <TaskImportDialog
        isOpen={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        taskData={task}
        onImportComplete={onImportComplete}
      />
    </Card>
  );
}
export type { ExtractedTask };
