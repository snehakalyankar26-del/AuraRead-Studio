import { describe, expect, it } from 'vitest';
import { createDefaultPreferences } from '../../src/constants/sensoryPresets';
import { VALIDATION_LIMITS } from '../../src/constants/validationLimits';
import {
  parsePresetJson,
  serializePreferences,
  validateSensoryPreferences,
} from '../../src/utils/presetSerialization';

describe('presetSerialization utilities', () => {
  const defaults = createDefaultPreferences(false);

  it('round-trips valid sensory preferences cleanly', () => {
    const serialized = serializePreferences(defaults);
    const parsed = parsePresetJson(serialized, defaults);
    expect(parsed.errorMessage).toBeNull();
    expect(parsed.value).toEqual(defaults);
  });

  it('clamps out-of-range numeric values and falls back on invalid enums', () => {
    const result = validateSensoryPreferences(
      {
        theme: 'neon-invalid',
        fontFamily: 'comic-invalid',
        fontSizePx: 999,
        lineHeight: 0.2,
        wordsPerMinute: 1000,
        anchorHighlight: 'not-a-boolean',
      },
      defaults,
    );

    expect(result.isValid).toBe(true);
    expect(result.value.theme).toBe(defaults.theme);
    expect(result.value.fontFamily).toBe(defaults.fontFamily);
    expect(result.value.fontSizePx).toBe(VALIDATION_LIMITS.MAX_FONT_SIZE_PX);
    expect(result.value.lineHeight).toBe(VALIDATION_LIMITS.MIN_LINE_HEIGHT);
    expect(result.value.wordsPerMinute).toBe(VALIDATION_LIMITS.MAX_WPM);
    expect(result.value.anchorHighlight).toBe(defaults.anchorHighlight);
  });

  it('rejects malformed, oversized, and non-object JSON payloads', () => {
    expect(parsePresetJson('{broken', defaults).errorMessage).toBe(
      'Preset file is not valid JSON.',
    );
    expect(parsePresetJson('[]', defaults).errorMessage).toBe(
      'Preset file must contain a JSON object.',
    );
    const oversized = 'x'.repeat(VALIDATION_LIMITS.MAX_PRESET_JSON_BYTES + 1);
    expect(parsePresetJson(oversized, defaults).errorMessage).toContain('16 KB');
  });

  it('ignores unexpected prototype pollution keys', () => {
    const payload = '{"__proto__":{"polluted":true},"preferences":{"theme":"dark","extra":"bad"}}';
    const parsed = parsePresetJson(payload, defaults);
    expect(parsed.errorMessage).toBeNull();
    expect(parsed.value.theme).toBe('dark');
    expect('extra' in parsed.value).toBe(false);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });
});
