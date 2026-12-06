import {
  ALLOWED_IMPORT_EXTENSIONS,
  VALIDATION_LIMITS,
} from '../constants/validationLimits';
import { sanitizeDocumentText } from './sanitizeText';

/**
 * Validates file extension and byte size before reading a user-selected document.
 */
export function validateImportFile(file: Pick<File, 'name' | 'size'>): string | null {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_IMPORT_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasAllowedExtension) {
    return 'Only plain text (.txt) and Markdown (.md) files are supported.';
  }
  if (file.size <= 0) {
    return 'The selected file is empty.';
  }
  if (file.size > VALIDATION_LIMITS.MAX_IMPORT_BYTES) {
    return 'File exceeds the 250 KB safety limit.';
  }
  return null;
}

/**
 * Reads and sanitizes a validated local text or Markdown file.
 */
export async function readSafeTextFile(
  file: File,
): Promise<{ text: string | null; errorMessage: string | null }> {
  const validationError = validateImportFile(file);
  if (validationError) {
    return { text: null, errorMessage: validationError };
  }

  try {
    const rawContent = await file.text();
    const sanitized = sanitizeDocumentText(rawContent).trim();
    if (sanitized.length === 0) {
      return { text: null, errorMessage: 'No readable text was found in the file.' };
    }
    return { text: sanitized, errorMessage: null };
  } catch {
    return { text: null, errorMessage: 'Unable to read the selected file.' };
  }
}
