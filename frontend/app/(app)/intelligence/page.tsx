'use client';

import * as React from 'react';
import { Mic, Sparkles, FileImage } from 'lucide-react';
import { DragDropUploader } from '@/components/intelligence/drag-drop-uploader';
import { VoiceRecorder } from '@/components/intelligence/voice-recorder';
import { ExtractedTaskCard } from '@/components/intelligence/extracted-task-card';
import { ExtractionHistory } from '@/components/intelligence/extraction-history';
import { LoadingSkeleton } from '@/components/intelligence/loading-skeleton';
import { EmptyState } from '@/components/intelligence/empty-state';
import { ErrorState } from '@/components/intelligence/error-state';
import { useUploadFile, useOcrExtraction, useVoiceTranscription } from '@/hooks/use-intelligence';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useSearchParams, useRouter } from 'next/navigation';
import type { ExtractedTask } from '@/services/intelligence-api';

function IntelligenceContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Tab states
  const modeParam = searchParams.get('mode');
  const activeTab = modeParam === 'voice' ? 'voice' : 'ocr';
  
  const setActiveTab = (tab: 'ocr' | 'voice') => {
    router.replace(`/intelligence?mode=${tab}`);
  };

  // Result state
  const [extractedTask, setExtractedTask] = React.useState<ExtractedTask | null>(null);
  const [extractedRawText, setExtractedRawText] = React.useState<string | undefined>(undefined);
  const [extractedTranscript, setExtractedTranscript] = React.useState<string | undefined>(undefined);
  const [statusState, setStatusState] = React.useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = React.useState('');

  // API hooks
  const uploadFileMutation = useUploadFile();
  const ocrMutation = useOcrExtraction();
  const voiceMutation = useVoiceTranscription();

  const handleDocumentUpload = async (file: File) => {
    setStatusState('loading');
    setExtractedTask(null);
    setExtractedRawText(undefined);
    setExtractedTranscript(undefined);

    try {
      // 1. Upload file
      const uploadRes = await uploadFileMutation.mutateAsync(file);
      // 2. Trigger OCR
      const ocrRes = await ocrMutation.mutateAsync(uploadRes.fileId);
      
      setExtractedTask(ocrRes.extracted);
      setExtractedRawText(ocrRes.rawText);
      setStatusState('success');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to extract text from document.');
      setStatusState('error');
    }
  };

  const handleVoiceTranscribe = async (file: Blob) => {
    setStatusState('loading');
    setExtractedTask(null);
    setExtractedRawText(undefined);
    setExtractedTranscript(undefined);

    try {
      // 1. Upload audio note
      const uploadRes = await uploadFileMutation.mutateAsync(file as File);
      // 2. Trigger voice note parsing
      const voiceRes = await voiceMutation.mutateAsync(uploadRes.fileId);
      
      // Adapt the ExtractedVoiceData to the ExtractedTask structure for the card
      const mappedTask: ExtractedTask = {
        title: voiceRes.extracted.taskTitle,
        subject: voiceRes.extracted.category || 'Voice note',
        deadline: voiceRes.extracted.dueDate,
        priority: voiceRes.extracted.priority,
        estimatedDuration: voiceRes.extracted.duration,
        checklistItems: voiceRes.suggestions || [],
        suggestedSubtasks: voiceRes.suggestions || [],
        description: voiceRes.extracted.reminder 
          ? `Reminder notes: ${voiceRes.extracted.reminder}\n\nTranscript:\n"${voiceRes.transcript}"`
          : `Transcript:\n"${voiceRes.transcript}"`,
      };

      setExtractedTask(mappedTask);
      setExtractedTranscript(voiceRes.transcript);
      setStatusState('success');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to transcribe speech.');
      setStatusState('error');
    }
  };

  const handleSelectHistoryItem = (item: { extracted: ExtractedTask; rawText?: string; transcript?: string }) => {
    setExtractedTask(item.extracted);
    setExtractedRawText(item.rawText);
    setExtractedTranscript(item.transcript);
    setStatusState('success');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold">OCR & Voice Intelligence</h1>
        <p className="text-sm text-muted-foreground">
          Import tasks dynamically from documents, syllabus PDFs, screenshots, or voice recordings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Input Column */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-card/40 border-border/70 backdrop-blur-md">
            <CardHeader className="pb-3">
              <div className="flex rounded-xl bg-muted/60 p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('ocr')}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all',
                    activeTab === 'ocr'
                      ? 'bg-primary text-white shadow-md shadow-primary/10'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/40',
                  )}
                >
                  <FileImage className="h-4 w-4" />
                  Document / Screenshot
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('voice')}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all',
                    activeTab === 'voice'
                      ? 'bg-primary text-white shadow-md shadow-primary/10'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/40',
                  )}
                >
                  <Mic className="h-4 w-4" />
                  Voice Note
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {activeTab === 'ocr' ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Upload syllabus, screenshot or homework sheet
                  </p>
                  <DragDropUploader
                    onUpload={handleDocumentUpload}
                    isUploading={statusState === 'loading'}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Record audio task details
                  </p>
                  <VoiceRecorder
                    onTranscribe={handleVoiceTranscribe}
                    isTranscribing={statusState === 'loading'}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* History widget in main flow for mobile compatibility */}
          <div className="block lg:hidden">
            <ExtractionHistory onSelectResult={handleSelectHistoryItem} />
          </div>

          {/* Dynamic preview block */}
          {statusState === 'loading' && <LoadingSkeleton />}

          {statusState === 'error' && (
            <ErrorState
              description={errorMsg}
              onRetry={() => {
                setStatusState('idle');
              }}
            />
          )}

          {statusState === 'success' && extractedTask && (
            <ExtractedTaskCard
              task={extractedTask}
              rawText={extractedRawText || extractedTranscript}
              onImportComplete={() => {
                // Clear state on import
                setExtractedTask(null);
                setExtractedRawText(undefined);
                setExtractedTranscript(undefined);
                setStatusState('idle');
              }}
            />
          )}

          {statusState === 'idle' && (
            <EmptyState
              icon={Sparkles}
              title="Awaiting analysis"
              description="Upload files or record voice recordings above. The extracted assignment details will be generated here."
            />
          )}
        </div>

        {/* Sidebar logs Column (only desktop) */}
        <div className="hidden lg:block space-y-4">
          <ExtractionHistory onSelectResult={handleSelectHistoryItem} />
        </div>
      </div>
    </div>
  );
}

export default function IntelligencePage() {
  return (
    <React.Suspense fallback={<div className="p-6 text-xs text-muted-foreground">Loading...</div>}>
      <IntelligenceContent />
    </React.Suspense>
  );
}
