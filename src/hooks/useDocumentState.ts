import { useCallback, useState } from 'react';
import { CURATED_PASSAGES } from '../constants/passages';
import { CUSTOM_PASSAGE_ID } from '../constants/validationLimits';
import { sanitizeDocumentText } from '../utils/sanitizeText';
import {
  loadStoredPassageId,
  loadStoredText,
  saveStoredPassageId,
  saveStoredText,
} from '../utils/storage';

const DEFAULT_PASSAGE = CURATED_PASSAGES[0];

/**
 * Manages the active curated or custom document text with safe local persistence.
 */
export function useDocumentState(onAnnounce: (message: string) => void) {
  const fallbackId = DEFAULT_PASSAGE?.id ?? CUSTOM_PASSAGE_ID;
  const fallbackText = DEFAULT_PASSAGE?.content ?? '';

  const [activePassageId, setActivePassageId] = useState<string>(() =>
    loadStoredPassageId(fallbackId),
  );
  const [documentText, setDocumentText] = useState<string>(() => loadStoredText(fallbackText));

  const selectPassage = useCallback(
    (passageId: string) => {
      setActivePassageId(passageId);
      saveStoredPassageId(passageId);
      const found = CURATED_PASSAGES.find((item) => item.id === passageId);
      if (found) {
        setDocumentText(found.content);
        saveStoredText(found.content);
        onAnnounce(`Loaded passage: ${found.title}.`);
      }
    },
    [onAnnounce],
  );

  const changeText = useCallback((nextText: string) => {
    const sanitized = sanitizeDocumentText(nextText);
    setActivePassageId(CUSTOM_PASSAGE_ID);
    setDocumentText(sanitized);
    saveStoredPassageId(CUSTOM_PASSAGE_ID);
    saveStoredText(sanitized);
  }, []);

  return { activePassageId, documentText, selectPassage, changeText };
}
