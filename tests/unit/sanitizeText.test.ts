import { describe, expect, it } from 'vitest';
import { VALIDATION_LIMITS } from '../../src/constants/validationLimits';
import {
  sanitizeDocumentText,
  sanitizeFileName,
  splitIntoParagraphs,
  splitIntoWords,
} from '../../src/utils/sanitizeText';

describe('sanitizeText utilities', () => {
  it('strips unsafe control characters and normalizes CRLF line endings', () => {
    const raw = 'Hello\u0000 World\u0007\r\n\r\nSecond\rparagraph';
    expect(sanitizeDocumentText(raw)).toBe('Hello World\n\nSecond\nparagraph');
  });

  it('truncates documents exceeding MAX_DOCUMENT_LENGTH', () => {
    const oversized = 'a'.repeat(VALIDATION_LIMITS.MAX_DOCUMENT_LENGTH + 500);
    const result = sanitizeDocumentText(oversized);
    expect(result.length).toBe(VALIDATION_LIMITS.MAX_DOCUMENT_LENGTH);
  });

  it('splits paragraphs and ignores blank whitespace blocks', () => {
    const paragraphs = splitIntoParagraphs('First   line.\n\n   \n\nSecond   line.');
    expect(paragraphs).toEqual(['First line.', 'Second line.']);
    expect(splitIntoParagraphs('   ')).toEqual([]);
  });

  it('splits words cleanly and handles empty input', () => {
    expect(splitIntoWords('  adaptive   digital  reading ')).toEqual([
      'adaptive',
      'digital',
      'reading',
    ]);
    expect(splitIntoWords('')).toEqual([]);
  });

  it('sanitizes filenames into safe ASCII slugs with fallback', () => {
    expect(sanitizeFileName('../../My Weird Profile!.json')).toBe('my-weird-profile-json');
    expect(sanitizeFileName('***')).toBe('auraread-preset');
  });
});
