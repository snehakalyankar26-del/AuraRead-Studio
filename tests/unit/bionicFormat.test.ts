import { describe, expect, it } from 'vitest';
import {
  computeAnchorLength,
  segmentParagraphWords,
  segmentWordForAnchor,
} from '../../src/utils/bionicFormat';

describe('bionicFormat utilities', () => {
  it('calculates proportional anchor prefix lengths', () => {
    expect(computeAnchorLength(0)).toBe(0);
    expect(computeAnchorLength(1)).toBe(1);
    expect(computeAnchorLength(3)).toBe(1);
    expect(computeAnchorLength(5)).toBe(2);
    expect(computeAnchorLength(8)).toBe(3);
    expect(computeAnchorLength(12)).toBe(5);
  });

  it('preserves leading and trailing punctuation around anchored words', () => {
    const segment = segmentWordForAnchor('"reading,"', true);
    expect(segment).toEqual({
      prefix: '"rea',
      suffix: 'ding,"',
      trailingSpace: ' ',
    });
  });

  it('handles symbol-only tokens gracefully', () => {
    expect(segmentWordForAnchor('---', false)).toEqual({
      prefix: '',
      suffix: '---',
      trailingSpace: '',
    });
  });

  it('segments paragraphs and returns empty array for blank input', () => {
    expect(segmentParagraphWords('   ')).toEqual([]);
    const segments = segmentParagraphWords('Calm focus');
    expect(segments).toHaveLength(2);
    expect(segments[0]?.trailingSpace).toBe(' ');
    expect(segments[1]?.trailingSpace).toBe('');
  });
});
