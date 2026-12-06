import { useCallback, useEffect, useMemo, useState } from 'react';
import { splitIntoWords } from '../utils/sanitizeText';

interface UseKineticPlayerOptions {
  readonly text: string;
  readonly wordsPerMinute: number;
  readonly chunkSize: number;
  readonly isActive: boolean;
}

function usePlaybackTimer(
  isPlaying: boolean,
  wordsPerMinute: number,
  chunkSize: number,
  totalWords: number,
  onAdvance: () => void,
): void {
  useEffect(() => {
    if (!isPlaying || totalWords === 0) {
      return;
    }
    const intervalMs = Math.max(80, Math.round((60_000 / wordsPerMinute) * chunkSize));
    const timer = window.setInterval(onAdvance, intervalMs);
    return () => {
      window.clearInterval(timer);
    };
  }, [chunkSize, isPlaying, onAdvance, totalWords, wordsPerMinute]);
}

function computeProgress(cursor: number, chunk: number, total: number): number {
  if (total === 0) {
    return 0;
  }
  return Math.min(100, Math.round(((cursor + chunk) / total) * 100));
}

/**
 * Drives paced RSVP/chunked word streaming with play/pause, step, and reset controls.
 */
export function useKineticPlayer({
  text,
  wordsPerMinute,
  chunkSize,
  isActive,
}: UseKineticPlayerOptions) {
  const words = useMemo(() => splitIntoWords(text), [text]);
  const [cursorIndex, setCursorIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const safeChunkSize = Math.max(1, chunkSize);
  const clampedCursor = words.length === 0 ? 0 : Math.min(cursorIndex, words.length - 1);

  useEffect(() => {
    setCursorIndex(0);
    setIsPlaying(false);
  }, [text]);

  useEffect(() => {
    if (!isActive && isPlaying) {
      setIsPlaying(false);
    }
  }, [isActive, isPlaying]);

  const advanceBeat = useCallback(() => {
    setCursorIndex((previous) => {
      const next = previous + safeChunkSize;
      if (next >= words.length) {
        setIsPlaying(false);
        return previous;
      }
      return next;
    });
  }, [safeChunkSize, words.length]);

  usePlaybackTimer(isPlaying, wordsPerMinute, safeChunkSize, words.length, advanceBeat);

  const togglePlay = useCallback(() => {
    if (words.length === 0) {
      return;
    }
    setIsPlaying((previous) => {
      if (!previous && clampedCursor + safeChunkSize >= words.length) {
        setCursorIndex(0);
      }
      return !previous;
    });
  }, [clampedCursor, safeChunkSize, words.length]);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setCursorIndex((prev) => Math.min(Math.max(0, words.length - 1), prev + safeChunkSize));
  }, [safeChunkSize, words.length]);

  const stepBackward = useCallback(() => {
    setIsPlaying(false);
    setCursorIndex((prev) => Math.max(0, prev - safeChunkSize));
  }, [safeChunkSize]);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCursorIndex(0);
  }, []);

  return {
    totalWords: words.length,
    cursorIndex: clampedCursor,
    currentChunk: words.slice(clampedCursor, clampedCursor + safeChunkSize).join(' '),
    progressPercent: computeProgress(clampedCursor, safeChunkSize, words.length),
    isPlaying,
    togglePlay,
    stepForward,
    stepBackward,
    reset,
  };
}
