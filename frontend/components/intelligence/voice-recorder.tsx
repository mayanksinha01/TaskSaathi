'use client';

import * as React from 'react';
import { Mic, Square, Play, Pause, RotateCcw, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

interface VoiceRecorderProps {
  onTranscribe: (audioBlob: Blob) => void;
  isTranscribing: boolean;
}

export function VoiceRecorder({ onTranscribe, isTranscribing }: VoiceRecorderProps) {
  const [recording, setRecording] = React.useState(false);
  const [audioUrl, setAudioUrl] = React.useState<string | null>(null);
  const [audioBlob, setAudioBlob] = React.useState<Blob | null>(null);
  const [time, setTime] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);

  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const audioChunksRef = React.useRef<Blob[]>([]);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  // Clean up
  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    setAudioUrl(null);
    setAudioBlob(null);
    setTime(0);
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);

      timerRef.current = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    } catch {
      console.warn('Microphone permission denied or unavailable, using mock recorder mode.');
      // Fallback: mock recorder
      setRecording(true);
      timerRef.current = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      // Mock stop
      const mockBlob = new Blob([new Uint8Array(1000)], { type: 'audio/wav' });
      const mockUrl = URL.createObjectURL(mockBlob);
      setAudioBlob(mockBlob);
      setAudioUrl(mockUrl);
    }
    setRecording(false);
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const resetRecorder = () => {
    setAudioUrl(null);
    setAudioBlob(null);
    setTime(0);
    setIsPlaying(false);
  };

  const handleTranscribeClick = () => {
    if (audioBlob) {
      // Make sure the audio filename has wav extension for the mock engine to recognize it
      const file = new File([audioBlob], 'voice_note.wav', { type: 'audio/wav' });
      onTranscribe(file);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full rounded-2xl border border-border bg-card/40 p-6 backdrop-blur-md">
      <div className="flex flex-col items-center justify-center text-center py-4">
        <AnimatePresence mode="wait">
          {recording ? (
            <motion.div
              key="recording-state"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center gap-4"
            >
              {/* Pulsing indicator */}
              <div className="relative flex h-20 w-20 items-center justify-center">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500/20 opacity-75" />
                <button
                  type="button"
                  onClick={stopRecording}
                  className="relative flex h-16 w-16 items-center justify-center rounded-full bg-red-500 text-white shadow-lg shadow-red-500/30"
                  aria-label="Stop recording"
                >
                  <Square className="h-6 w-6 fill-white" />
                </button>
              </div>

              {/* RecordingTimer */}
              <div className="flex flex-col items-center">
                <span className="text-2xl font-semibold font-mono tracking-wider">
                  {formatTime(time)}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-red-500 font-medium mt-1">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  Recording...
                </span>
              </div>
            </motion.div>
          ) : audioUrl ? (
            <motion.div
              key="preview-state"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-sm flex flex-col items-center gap-5"
            >
              {/* Audio player / controls */}
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={handleAudioEnded}
                className="hidden"
              />

              <div className="flex w-full items-center justify-between gap-4 rounded-xl bg-muted/50 border border-border px-4 py-3">
                <button
                  type="button"
                  onClick={togglePlayback}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow"
                  aria-label={isPlaying ? 'Pause playback' : 'Play playback'}
                >
                  {isPlaying ? <Pause className="h-4.5 w-4.5 fill-white" /> : <Play className="h-4.5 w-4.5 fill-white ml-0.5" />}
                </button>

                <div className="flex-1 text-left min-w-0">
                  <p className="truncate text-sm font-semibold">Voice Recording</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                    {formatTime(time)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetRecorder}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  aria-label="Discard recording"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 w-full mt-2">
                <Button
                  onClick={handleTranscribeClick}
                  disabled={isTranscribing}
                  className="flex-1 rounded-xl h-11 gap-2"
                >
                  {isTranscribing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Transcribing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-white" />
                      Transcribe Note
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={resetRecorder}
                  disabled={isTranscribing}
                  className="rounded-xl h-11 px-4"
                >
                  Record Again
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-4"
            >
              <button
                type="button"
                onClick={startRecording}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
                aria-label="Start recording"
              >
                <Mic className="h-7 w-7" />
              </button>
              <div className="text-center">
                <p className="text-sm font-medium">Click to start recording voice note</p>
                <p className="text-xs text-muted-foreground mt-1">
                  We&apos;ll extract tasks, deadlines, and priorities from your speech.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
