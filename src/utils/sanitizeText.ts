import { VALIDATION_LIMITS } from '../constants/validationLimits';

const UNSAFE_CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Strips unsafe control characters, normalizes line endings, and bounds document length.
 */
export function sanitizeDocumentText(rawInput: string): string {
  const withoutUnsafeChars = rawInput.replace(UNSAFE_CONTROL_CHARS_REGEX, '');
  const normalizedNewlines = withoutUnsafeChars.replace(/\r\n?/g, '\n');
  if (normalizedNewlines.length <= VALIDATION_LIMITS.MAX_DOCUMENT_LENGTH) {
    return normalizedNewlines;
  }
  return normalizedNewlines.slice(0, VALIDATION_LIMITS.MAX_DOCUMENT_LENGTH);
}

/**
 * Splits normalized document text into non-empty paragraphs.
 */
export function splitIntoParagraphs(text: string): readonly string[] {
  const sanitized = sanitizeDocumentText(text).trim();
  if (sanitized.length === 0) {
    return [];
  }
  return sanitized
    .split(/\n\s*\n+/)
    .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
    .filter((paragraph) => paragraph.length > 0);
}

/**
 * Splits normalized document text into whitespace-delimited tokens.
 */
export function splitIntoWords(text: string): readonly string[] {
  const sanitized = sanitizeDocumentText(text).trim();
  if (sanitized.length === 0) {
    return [];
  }
  return sanitized.split(/\s+/).filter((token) => token.length > 0);
}

/**
 * Produces a safe ASCII filename fragment for local downloads.
 */
export function sanitizeFileName(rawName: string): string {
  const cleaned = rawName
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned.length > 0 ? cleaned.slice(0, 48) : 'auraread-preset';
}
