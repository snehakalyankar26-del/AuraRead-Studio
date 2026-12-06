/**
 * Shared validation bounds, storage keys, and safe parsing limits.
 */
export const VALIDATION_LIMITS = {
  MAX_DOCUMENT_LENGTH: 50_000,
  MAX_IMPORT_BYTES: 250_000,
  MAX_PRESET_JSON_BYTES: 16_384,
  MIN_FONT_SIZE_PX: 15,
  MAX_FONT_SIZE_PX: 28,
  MIN_LINE_HEIGHT: 1.3,
  MAX_LINE_HEIGHT: 2.2,
  MIN_LETTER_SPACING_EM: 0,
  MAX_LETTER_SPACING_EM: 0.14,
  MIN_MEASURE_CH: 42,
  MAX_MEASURE_CH: 78,
  MIN_WPM: 120,
  MAX_WPM: 450,
  MIN_CHUNK_SIZE: 1,
  MAX_CHUNK_SIZE: 3,
} as const;

/**
 * Versioned localStorage keys so schema updates fail safely.
 */
export const STORAGE_KEYS = {
  PREFERENCES: 'auraread_sensory_preferences_v1',
  DOCUMENT_TEXT: 'auraread_document_text_v1',
  ACTIVE_PASSAGE_ID: 'auraread_active_passage_v1',
} as const;

/**
 * Allowed plain-text file extensions for safe local document import.
 */
export const ALLOWED_IMPORT_EXTENSIONS: readonly string[] = ['.txt', '.md'];

/**
 * Key identifier used when the user supplies their own custom document.
 */
export const CUSTOM_PASSAGE_ID = 'custom-document';
