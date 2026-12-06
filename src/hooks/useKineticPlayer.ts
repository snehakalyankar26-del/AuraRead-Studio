import { useCallback, useEffect, useMemo, useState } from 'react';
import { splitIntoWords } from '../utils/sanitizeText';

interface UseKineticPlayerOptions {
  readonly text: string;
  readonly wordsPerMinute: number;
  readonly chunkSize: number;
  readonly isActive: boolean;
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

  useEffect(() => {
    if (!isPlaying || words.length === 0) {
      return;
    }
    const intervalMs = Math.max(80, Math.round((60_000 / wordsPerMinute) * safeChunkSize));
    const timer = window.setInterval(() => {
      setCursorIndex((previous) => {
        const next = previous + safeChunkSize;
        if (next >= words.length) {
          setIsPlaying(false);
          return previous;
        }
        return next;
      });
    }, intervalMs);

    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying, safeChunkSize, words.length, wordsPerMinute]);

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
    setCursorIndex((previous) => Math.min(Math.max(0, words.length - 1), previous + safeChunkSize));
  }, [safeChunkSize, words.length]);

  const stepBackward = useCallback(() => {
    setIsPlaying(false);
    setCursorIndex((previous) => Math.max(0, previous - safeChunkSize));
  }, [safeChunkSize]);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCursorIndex(0);
  }, []);

  const currentChunk = words.slice(clampedCursor, clampedCursor + safeChunkSize).join(' ');
  const progressPercent =
    words.length === 0
      ? 0
      : Math.min(100, Math.round(((clampedCursor + safeChunkSize) / words.length) * 100));

  return {
    totalWords: words.length,
    cursorIndex: clampedCursor,
    currentChunk,
    progressPercent,
    isPlaying,
    togglePlay,
    stepForward,
    stepBackward,
    reset,
  };
}
