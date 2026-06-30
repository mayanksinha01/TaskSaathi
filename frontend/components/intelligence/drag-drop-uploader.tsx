'use client';

import * as React from 'react';
import { FileUp, FileText, Loader2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DragDropUploaderProps {
  onUpload: (file: File) => void;
  isUploading: boolean;
  allowedExtensions?: string[];
  maxSizeMB?: number;
}

export function DragDropUploader({
  onUpload,
  isUploading,
  allowedExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.pdf'],
  maxSizeMB = 10,
}: DragDropUploaderProps) {
  const [dragActive, setDragActive] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateFile = (file: File): boolean => {
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      alert(`Invalid file extension. Allowed extensions: ${allowedExtensions.join(', ')}`);
      return false;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      alert(`File is too large. Max size allowed is ${maxSizeMB}MB.`);
      return false;
    }
    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        processFile(file);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        processFile(file);
      }
    }
  };

  const processFile = (file: File) => {
    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadSubmit = () => {
    if (selectedFile) {
      onUpload(selectedFile);
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept={allowedExtensions.join(',')}
        onChange={handleChange}
      />

      <AnimatePresence mode="wait">
        {!selectedFile ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={handleButtonClick}
            className={cn(
              'group flex flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center transition-all cursor-pointer min-h-[220px]',
              dragActive
                ? 'border-primary bg-primary/10 scale-98 shadow-md'
                : 'border-border/70 bg-card/40 hover:bg-card/60 hover:border-border/100',
            )}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary group-hover:scale-110 transition-transform mb-4">
              <FileUp className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium">Drag & drop your files here or browse</p>
            <p className="text-xs text-muted-foreground mt-1.5">
              Supports PDF, PNG, JPG, JPEG, WEBP (max {maxSizeMB}MB)
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="rounded-2xl border border-border bg-card/50 p-5 backdrop-blur-md relative"
          >
            <button
              type="button"
              onClick={clearFile}
              className="absolute right-4 top-4 rounded-lg p-1 text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex gap-4">
              {/* File Preview Thumbnail */}
              <div className="h-16 w-16 shrink-0 rounded-xl bg-muted border border-border flex items-center justify-center overflow-hidden">
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  <FileText className="h-8 w-8 text-muted-foreground" />
                )}
              </div>

              {/* File Details */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • {selectedFile.type || 'Document'}
                </p>

                <div className="flex items-center gap-2 mt-4">
                  <Button
                    onClick={handleUploadSubmit}
                    disabled={isUploading}
                    className="h-8 rounded-lg px-4 gap-2"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Extracting...
                      </>
                    ) : (
                      'Analyze Document'
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={clearFile}
                    disabled={isUploading}
                    className="h-8 rounded-lg px-3"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
