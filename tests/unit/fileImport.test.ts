import { describe, expect, it } from 'vitest';
import { VALIDATION_LIMITS } from '../../src/constants/validationLimits';
import { readSafeTextFile, validateImportFile } from '../../src/utils/fileImport';

describe('fileImport utilities', () => {
  it('rejects unsupported extensions, empty files, and oversized files', () => {
    expect(validateImportFile({ name: 'payload.html', size: 100 })).toContain('.txt');
    expect(validateImportFile({ name: 'empty.txt', size: 0 })).toContain('empty');
    expect(
      validateImportFile({
        name: 'huge.md',
        size: VALIDATION_LIMITS.MAX_IMPORT_BYTES + 1,
      }),
    ).toContain('250 KB');
  });

  it('accepts valid .txt and .md files and sanitizes imported content', async () => {
    const file = new File(['Hello\u0000 adaptive\r\nworld!'], 'notes.md', {
      type: 'text/markdown',
    });
    const result = await readSafeTextFile(file);
    expect(result.errorMessage).toBeNull();
    expect(result.text).toBe('Hello adaptive\nworld!');
  });

  it('rejects whitespace-only text files gracefully', async () => {
    const file = new File(['   \n\t  '], 'blank.txt', { type: 'text/plain' });
    const result = await readSafeTextFile(file);
    expect(result.text).toBeNull();
    expect(result.errorMessage).toContain('No readable text');
  });
});
