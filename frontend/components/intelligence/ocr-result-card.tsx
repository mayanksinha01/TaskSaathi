'use client';

import * as React from 'react';
import { ExtractedTaskCard } from '@/components/intelligence/extracted-task-card';
import type { OCRResult } from '@/services/intelligence-api';

interface OCRResultCardProps {
  result: OCRResult;
  onImportComplete?: () => void;
}

export function OCRResultCard({ result, onImportComplete }: OCRResultCardProps) {
  return (
    <ExtractedTaskCard
      task={result.extracted}
      rawText={result.rawText}
      onImportComplete={onImportComplete}
    />
  );
}
