import { apiClient } from '@/services/api-client';
import { env } from '@/lib/env';
import type { Priority } from '@/types/domain';

const BASE = '/api/intelligence';

export interface UploadResponse {
  fileId: string;
  filename: string;
  contentType: string;
  fileSize: number;
  type: 'document' | 'voice';
}

export interface ExtractedTask {
  title: string;
  assignmentName?: string;
  deadline?: string;
  subject?: string;
  priority: Priority;
  estimatedDuration: number;
  checklistItems: string[];
  suggestedSubtasks: string[];
  description?: string;
}

export interface OCRResult {
  rawText: string;
  extracted: ExtractedTask;
}

export interface VoiceResult {
  transcript: string;
  extracted: {
    taskTitle: string;
    dueDate?: string;
    priority: Priority;
    duration: number;
    reminder?: string;
    category?: string;
  };
  suggestions: string[];
}

export interface HistoryItem {
  id: string;
  sourceType: 'document' | 'voice';
  sourceId: string;
  filename: string;
  extractedData?: ExtractedTask | any;
  status: 'success' | 'failed';
  errorMessage?: string;
  createdAt: string;
}

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${BASE}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Upload failed with status ${response.status}`);
  }

  return response.json();
}

export const intelligenceApi = {
  ocr: (fileId: string) => apiClient.post<OCRResult>(`${BASE}/ocr`, { fileId }),
  voice: (fileId: string) => apiClient.post<VoiceResult>(`${BASE}/voice`, { fileId }),
  extractTask: (text: string) => apiClient.post<ExtractedTask>(`${BASE}/extract-task`, { text }),
  getHistory: () => apiClient.get<HistoryItem[]>(`${BASE}/history`),
  deleteHistory: (id: string) => apiClient.delete<void>(`${BASE}/history/${id}`),
};
