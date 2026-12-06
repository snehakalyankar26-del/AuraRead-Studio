import type { BionicWordSegments } from '../types/experience';

const LEADING_PUNCTUATION_REGEX = /^([^A-Za-z0-9]*)([A-Za-z0-9'-]+)(.*)$/;

/**
 * Computes how many leading characters of a word serve as a visual fixation anchor.
 */
export function computeAnchorLength(coreLength: number): number {
  if (coreLength <= 0) {
    return 0;
  }
  if (coreLength === 1) {
    return 1;
  }
  if (coreLength <= 3) {
    return 1;
  }
  if (coreLength <= 6) {
    return 2;
  }
  if (coreLength <= 9) {
    return 3;
  }
  return Math.ceil(coreLength * 0.4);
}

/**
 * Splits a single token into a bolded saccade anchor prefix and regular suffix.
 */
export function segmentWordForAnchor(
  token: string,
  hasTrailingSpace: boolean,
): BionicWordSegments {
  const trailingSpace = hasTrailingSpace ? ' ' : '';
  const match = LEADING_PUNCTUATION_REGEX.exec(token);
  if (!match) {
    return { prefix: '', suffix: token, trailingSpace };
  }

  const leading = match[1] ?? '';
  const core = match[2] ?? '';
  const trailing = match[3] ?? '';
  const anchorLength = computeAnchorLength(core.length);

  return {
    prefix: `${leading}${core.slice(0, anchorLength)}`,
    suffix: `${core.slice(anchorLength)}${trailing}`,
    trailingSpace,
  };
}

/**
 * Converts a paragraph string into safe structured segments for React rendering.
 */
export function segmentParagraphWords(paragraph: string): readonly BionicWordSegments[] {
  const trimmed = paragraph.trim();
  if (trimmed.length === 0) {
    return [];
  }
  const tokens = trimmed.split(/\s+/);
  return tokens.map((token, index) =>
    segmentWordForAnchor(token, index < tokens.length - 1),
  );
}
