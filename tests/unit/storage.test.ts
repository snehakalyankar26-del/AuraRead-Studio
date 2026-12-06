import { describe, expect, it, vi } from 'vitest';
import { createDefaultPreferences } from '../../src/constants/sensoryPresets';
import { STORAGE_KEYS } from '../../src/constants/validationLimits';
import {
  loadStoredPassageId,
  loadStoredPreferences,
  loadStoredText,
  saveStoredPassageId,
  saveStoredPreferences,
  saveStoredText,
} from '../../src/utils/storage';

describe('storage utilities', () => {
  const defaults = createDefaultPreferences(false);

  it('persists and loads preferences, text, and passage IDs', () => {
    expect(saveStoredPreferences({ ...defaults, theme: 'sage' })).toBe(true);
    expect(loadStoredPreferences(defaults).theme).toBe('sage');

    expect(saveStoredText('Saved local notes')).toBe(true);
    expect(loadStoredText('Fallback')).toBe('Saved local notes');

    expect(saveStoredPassageId('custom-document')).toBe(true);
    expect(loadStoredPassageId('fallback-id')).toBe('custom-document');
  });

  it('recovers gracefully from corrupted JSON in localStorage', () => {
    window.localStorage.setItem(STORAGE_KEYS.PREFERENCES, '{corrupted');
    expect(loadStoredPreferences(defaults)).toEqual(defaults);
  });

  it('returns fallback values when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(loadStoredPreferences(defaults)).toEqual(defaults);
    expect(loadStoredText('Fallback text')).toBe('Fallback text');
    expect(saveStoredPreferences(defaults)).toBe(false);
    expect(saveStoredText('Test')).toBe(false);

    spy.mockRestore();
    setSpy.mockRestore();
  });
});
