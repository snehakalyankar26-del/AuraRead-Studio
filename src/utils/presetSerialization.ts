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

function clampNumber(
  raw: unknown,
  min: number,
  max: number,
  fallback: number,
  decimals = 0,
): number {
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

function normalizeTypographyBounds(
  candidate: Record<string, unknown>,
  fallback: SensoryPreferences,
) {
  return {
    fontSizePx: clampNumber(
      candidate['fontSizePx'],
      VALIDATION_LIMITS.MIN_FONT_SIZE_PX,
      VALIDATION_LIMITS.MAX_FONT_SIZE_PX,
      fallback.fontSizePx,
    ),
    lineHeight: clampNumber(
      candidate['lineHeight'],
      VALIDATION_LIMITS.MIN_LINE_HEIGHT,
      VALIDATION_LIMITS.MAX_LINE_HEIGHT,
      fallback.lineHeight,
      2,
    ),
    letterSpacingEm: clampNumber(
      candidate['letterSpacingEm'],
      VALIDATION_LIMITS.MIN_LETTER_SPACING_EM,
      VALIDATION_LIMITS.MAX_LETTER_SPACING_EM,
      fallback.letterSpacingEm,
      2,
    ),
    measureCh: clampNumber(
      candidate['measureCh'],
      VALIDATION_LIMITS.MIN_MEASURE_CH,
      VALIDATION_LIMITS.MAX_MEASURE_CH,
      fallback.measureCh,
    ),
  };
}

function normalizePacingAndFlags(candidate: Record<string, unknown>, fallback: SensoryPreferences) {
  return {
    anchorHighlight: pickBoolean(candidate['anchorHighlight'], fallback.anchorHighlight),
    focusSpotlight: pickBoolean(candidate['focusSpotlight'], fallback.focusSpotlight),
    wordsPerMinute: clampNumber(
      candidate['wordsPerMinute'],
      VALIDATION_LIMITS.MIN_WPM,
      VALIDATION_LIMITS.MAX_WPM,
      fallback.wordsPerMinute,
    ),
    chunkSize: clampNumber(
      candidate['chunkSize'],
      VALIDATION_LIMITS.MIN_CHUNK_SIZE,
      VALIDATION_LIMITS.MAX_CHUNK_SIZE,
      fallback.chunkSize,
    ),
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
    ...normalizeTypographyBounds(candidate, fallback),
    ...normalizePacingAndFlags(candidate, fallback),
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
    if (!isPlainRecord(parsed)) {
      return { record: null, error: 'Preset file must contain a JSON object.' };
    }
    return { record: parsed, error: null };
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
