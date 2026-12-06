import { useCallback, useEffect, useState } from 'react';

function supportsSpeech(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

function speakUtterance(text: string, wordsPerMinute: number, onDone: () => void): void {
  window.speechSynthesis.cancel();
  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.rate = Math.min(2, Math.max(0.7, Math.round((wordsPerMinute / 180) * 10) / 10));
  utterance.onend = onDone;
  utterance.onerror = onDone;
  window.speechSynthesis.speak(utterance);
}

function useStopSpeech(text: string, setIsSpeaking: (v: boolean) => void) {
  const stop = useCallback(() => {
    if (supportsSpeech()) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [setIsSpeaking]);
  useEffect(() => stop, [stop, text]);
  return stop;
}

function runToggleSpeech(
  text: string,
  wpm: number,
  isSpeaking: boolean,
  stop: () => void,
  setIsSpeaking: (v: boolean) => void,
  onAnnounce: (m: string) => void,
): void {
  if (!supportsSpeech() || text.trim().length === 0) {
    return;
  }
  if (isSpeaking) {
    stop();
    onAnnounce('Stopped voice narration.');
    return;
  }
  setIsSpeaking(true);
  speakUtterance(text, wpm, () => {
    setIsSpeaking(false);
  });
  onAnnounce('Started on-device voice narration.');
}

/**
 * Provides optional browser-native Web Speech read-aloud narration with zero external APIs.
 */
export function useSpeechNarration(text: string, wpm: number, onAnnounce: (m: string) => void) {
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechSupported] = useState<boolean>(supportsSpeech);
  const stop = useStopSpeech(text, setIsSpeaking);
  const toggleSpeak = useCallback(() => {
    runToggleSpeech(text, wpm, isSpeaking, stop, setIsSpeaking, onAnnounce);
  }, [isSpeaking, onAnnounce, stop, text, wpm]);
  return { isSpeaking, speechSupported, toggleSpeak, stop };
}
