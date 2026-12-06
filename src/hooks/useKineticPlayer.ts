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

function useResetOnTextOrInactive(
  text: string,
  isActive: boolean,
  setCursorIndex: (value: number) => void,
  setIsPlaying: (value: boolean) => void,
): void {
  useEffect(() => {
    setCursorIndex(0);
    setIsPlaying(false);
  }, [setCursorIndex, setIsPlaying, text]);
  useEffect(() => {
    if (!isActive) {
      setIsPlaying(false);
    }
  }, [isActive, setIsPlaying]);
}

function useStepActions(
  totalWords: number,
  chunkSize: number,
  setCursor: (updater: number | ((prev: number) => number)) => void,
  setPlaying: (value: boolean) => void,
) {
  const stepForward = useCallback(() => {
    setPlaying(false);
    setCursor((prev) => Math.min(Math.max(0, totalWords - 1), prev + chunkSize));
  }, [chunkSize, setCursor, setPlaying, totalWords]);
  const stepBackward = useCallback(() => {
    setPlaying(false);
    setCursor((prev) => Math.max(0, prev - chunkSize));
  }, [chunkSize, setCursor, setPlaying]);
  const reset = useCallback(() => {
    setPlaying(false);
    setCursor(0);
  }, [setCursor, setPlaying]);
  return { stepForward, stepBackward, reset };
}

function useTogglePlay(
  totalWords: number,
  cursor: number,
  chunkSize: number,
  setCursor: (value: number) => void,
  setPlaying: (updater: (prev: boolean) => boolean) => void,
) {
  return useCallback(() => {
    if (totalWords === 0) {
      return;
    }
    setPlaying((prev) => {
      if (!prev && cursor + chunkSize >= totalWords) {
        setCursor(0);
      }
      return !prev;
    });
  }, [chunkSize, cursor, setCursor, setPlaying, totalWords]);
}

function useAdvanceBeat(
  chunkSize: number,
  totalWords: number,
  setCursorIndex: (updater: (prev: number) => number) => void,
  setIsPlaying: (value: boolean) => void,
) {
  return useCallback(() => {
    setCursorIndex((prev) => {
      const next = prev + chunkSize;
      if (next >= totalWords) {
        setIsPlaying(false);
        return prev;
      }
      return next;
    });
  }, [chunkSize, setCursorIndex, setIsPlaying, totalWords]);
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
  const safeChunk = Math.max(1, chunkSize);
  const cursor = words.length === 0 ? 0 : Math.min(cursorIndex, words.length - 1);
  useResetOnTextOrInactive(text, isActive, setCursorIndex, setIsPlaying);
  const advance = useAdvanceBeat(safeChunk, words.length, setCursorIndex, setIsPlaying);
  usePlaybackTimer(isPlaying, wordsPerMinute, safeChunk, words.length, advance);
  const togglePlay = useTogglePlay(words.length, cursor, safeChunk, setCursorIndex, setIsPlaying);
  const steps = useStepActions(words.length, safeChunk, setCursorIndex, setIsPlaying);
  const progressPercent =
    words.length === 0 ? 0 : Math.min(100, Math.round(((cursor + safeChunk) / words.length) * 100));
  return {
    totalWords: words.length,
    cursorIndex: cursor,
    currentChunk: words.slice(cursor, cursor + safeChunk).join(' '),
    progressPercent,
    isPlaying,
    togglePlay,
    ...steps,
  };
}
