'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  intelligenceApi,
  uploadFile,
  type HistoryItem,
} from '@/services/intelligence-api';

export const intelligenceKeys = {
  all: ['intelligence'] as const,
  history: ['intelligence', 'history'] as const,
};

// ---- Queries ----
export function useExtractionHistory() {
  return useQuery<HistoryItem[]>({
    queryKey: intelligenceKeys.history,
    queryFn: intelligenceApi.getHistory,
  });
}

// ---- Mutations ----
export function useUploadFile() {
  return useMutation({
    mutationFn: (file: File) => uploadFile(file),
    onError: () => {
      toast.error('File upload failed. Make sure the file format is valid.');
    },
  });
}

export function useOcrExtraction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (fileId: string) => intelligenceApi.ocr(fileId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: intelligenceKeys.history });
    },
    onError: () => {
      toast.error('OCR Extraction failed.');
    },
  });
}

export function useVoiceTranscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (fileId: string) => intelligenceApi.voice(fileId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: intelligenceKeys.history });
    },
    onError: () => {
      toast.error('Voice transcription failed.');
    },
  });
}

export function useExtractTask() {
  return useMutation({
    mutationFn: (text: string) => intelligenceApi.extractTask(text),
    onError: () => {
      toast.error('Task parsing from text failed.');
    },
  });
}

export function useDeleteHistory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => intelligenceApi.deleteHistory(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: intelligenceKeys.history });
      toast.success('History item deleted');
    },
    onError: () => {
      toast.error('Could not delete history item.');
    },
  });
}
