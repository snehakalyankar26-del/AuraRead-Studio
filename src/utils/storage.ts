import { STORAGE_KEYS } from '../constants/validationLimits';
import type { SensoryPreferences } from '../types/experience';
import { validateSensoryPreferences } from './presetSerialization';
import { sanitizeDocumentText } from './sanitizeText';

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Loads validated sensory preferences from localStorage or returns the fallback.
 */
export function loadStoredPreferences(fallback: SensoryPreferences): SensoryPreferences {
  const raw = safeGetItem(STORAGE_KEYS.PREFERENCES);
  if (!raw) {
    return fallback;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return validateSensoryPreferences(parsed, fallback).value;
  } catch {
    return fallback;
  }
}

/**
 * Persists sensory preferences safely, returning false when storage is unavailable.
 */
export function saveStoredPreferences(preferences: SensoryPreferences): boolean {
  try {
    return safeSetItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(preferences));
  } catch {
    return false;
  }
}

/**
 * Loads sanitized document text from localStorage or returns the fallback passage.
 */
export function loadStoredText(fallback: string): string {
  const raw = safeGetItem(STORAGE_KEYS.DOCUMENT_TEXT);
  if (!raw) {
    return fallback;
  }
  const sanitized = sanitizeDocumentText(raw).trim();
  return sanitized.length > 0 ? sanitized : fallback;
}

/**
 * Persists sanitized document text safely.
 */
export function saveStoredText(text: string): boolean {
  return safeSetItem(STORAGE_KEYS.DOCUMENT_TEXT, sanitizeDocumentText(text));
}

/**
 * Loads the last active passage identifier safely.
 */
export function loadStoredPassageId(fallback: string): string {
  const raw = safeGetItem(STORAGE_KEYS.ACTIVE_PASSAGE_ID);
  return raw && raw.length <= 64 ? raw : fallback;
}

/**
 * Persists the active passage identifier safely.
 */
export function saveStoredPassageId(passageId: string): boolean {
  return safeSetItem(STORAGE_KEYS.ACTIVE_PASSAGE_ID, passageId);
}
