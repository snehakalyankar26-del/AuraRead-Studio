import { VALIDATION_LIMITS } from '../constants/validationLimits';
import type {
  FontFamilyOption,
  SensoryPreferences,
  SensoryProfileId,
  ThemeMode,
} from '../types/experience';

const VALID_THEMES = new Set<ThemeMode>(['light', 'sepia', 'sage', 'dark']);
const VALID_FONTS = new Set<FontFamilyOption>(['sans', 'humanist', 'serif', 'mono']);
const VALID_PROFILES = new Set<SensoryProfileId>([
  'focusFlow',
  'dyslexiaEase',
  'lowStimulation',
  'highContrastNight',
  'custom',
]);

interface PresetEnvelope {
  readonly version: number;
  readonly preferences: SensoryPreferences;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function clamp(raw: unknown, min: number, max: number, fallback: number, decimals = 0): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return fallback;
  }
  const bounded = Math.min(max, Math.max(min, raw));
  const factor = 10 ** decimals;
  return Math.round(bounded * factor) / factor;
}

function pickEnum<T extends string>(raw: unknown, allowed: Set<T>, fallback: T): T {
  return typeof raw === 'string' && allowed.has(raw as T) ? (raw as T) : fallback;
}

function pickBoolean(raw: unknown, fallback: boolean): boolean {
  return typeof raw === 'boolean' ? raw : fallback;
}

function normalizeTypography(raw: Record<string, unknown>, fb: SensoryPreferences) {
  const L = VALIDATION_LIMITS;
  return {
    fontSizePx: clamp(raw['fontSizePx'], L.MIN_FONT_SIZE_PX, L.MAX_FONT_SIZE_PX, fb.fontSizePx),
    lineHeight: clamp(raw['lineHeight'], L.MIN_LINE_HEIGHT, L.MAX_LINE_HEIGHT, fb.lineHeight, 2),
    letterSpacingEm: clamp(
      raw['letterSpacingEm'],
      L.MIN_LETTER_SPACING_EM,
      L.MAX_LETTER_SPACING_EM,
      fb.letterSpacingEm,
      2,
    ),
    measureCh: clamp(raw['measureCh'], L.MIN_MEASURE_CH, L.MAX_MEASURE_CH, fb.measureCh),
  };
}

function normalizePacing(raw: Record<string, unknown>, fb: SensoryPreferences) {
  const L = VALIDATION_LIMITS;
  return {
    anchorHighlight: pickBoolean(raw['anchorHighlight'], fb.anchorHighlight),
    focusSpotlight: pickBoolean(raw['focusSpotlight'], fb.focusSpotlight),
    wordsPerMinute: clamp(raw['wordsPerMinute'], L.MIN_WPM, L.MAX_WPM, fb.wordsPerMinute),
    chunkSize: clamp(raw['chunkSize'], L.MIN_CHUNK_SIZE, L.MAX_CHUNK_SIZE, fb.chunkSize),
  };
}

/**
 * Validates and clamps an untrusted preference object using an explicit field allow-list.
 */
export function validateSensoryPreferences(
  candidate: unknown,
  fallback: SensoryPreferences,
): { value: SensoryPreferences; isValid: boolean; errorMessage: string | null } {
  if (!isPlainRecord(candidate)) {
    return { value: fallback, isValid: false, errorMessage: 'Preset data must be a JSON object.' };
  }
  const normalized: SensoryPreferences = {
    profileId: pickEnum(candidate['profileId'], VALID_PROFILES, fallback.profileId),
    theme: pickEnum(candidate['theme'], VALID_THEMES, fallback.theme),
    fontFamily: pickEnum(candidate['fontFamily'], VALID_FONTS, fallback.fontFamily),
    ...normalizeTypography(candidate, fallback),
    ...normalizePacing(candidate, fallback),
  };
  return { value: normalized, isValid: true, errorMessage: null };
}

/**
 * Serializes sensory preferences into a versioned portable JSON document.
 */
export function serializePreferences(preferences: SensoryPreferences): string {
  const payload: PresetEnvelope = { version: 1, preferences };
  return JSON.stringify(payload, null, 2);
}

function parseJsonRecord(rawJson: string): {
  record: Record<string, unknown> | null;
  error: string | null;
} {
  if (rawJson.length > VALIDATION_LIMITS.MAX_PRESET_JSON_BYTES) {
    return { record: null, error: 'Preset file exceeds the maximum allowed size of 16 KB.' };
  }
  try {
    const parsed: unknown = JSON.parse(rawJson);
    return isPlainRecord(parsed)
      ? { record: parsed, error: null }
      : { record: null, error: 'Preset file must contain a JSON object.' };
  } catch {
    return { record: null, error: 'Preset file is not valid JSON.' };
  }
}

/**
 * Safely parses and validates an imported sensory preset JSON string.
 */
export function parsePresetJson(
  rawJson: string,
  fallback: SensoryPreferences,
): { value: SensoryPreferences; errorMessage: string | null } {
  const { record, error } = parseJsonRecord(rawJson);
  if (!record || error) {
    return { value: fallback, errorMessage: error };
  }
  const target = isPlainRecord(record['preferences']) ? record['preferences'] : record;
  const validated = validateSensoryPreferences(target, fallback);
  return { value: validated.value, errorMessage: validated.errorMessage };
}
