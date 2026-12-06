import { describe, expect, it } from 'vitest';
import {
  analyzeDocument,
  classifyReadability,
  computeFleschReadingEase,
  countSyllables,
  extractKeyTerms,
} from '../../src/utils/readabilityEngine';

describe('readabilityEngine utilities', () => {
  it('estimates syllables for short and multi-syllable words', () => {
    expect(countSyllables('')).toBe(0);
    expect(countSyllables('the')).toBe(1);
    expect(countSyllables('adaptive')).toBe(3);
    expect(countSyllables('accessibility')).toBe(6);
  });

  it('clamps Flesch Reading Ease between 0 and 100 and handles zero words', () => {
    expect(computeFleschReadingEase(0, 0, 0)).toBe(0);
    expect(computeFleschReadingEase(10, 1, 10)).toBeLessThanOrEqual(100);
    expect(computeFleschReadingEase(40, 1, 120)).toBe(0);
  });

  it('classifies readability bands accurately', () => {
    expect(classifyReadability(0, 0)).toBe('No Text Loaded');
    expect(classifyReadability(75, 20)).toBe('Accessible & Clear');
    expect(classifyReadability(55, 20)).toBe('Balanced Editorial');
    expect(classifyReadability(35, 20)).toBe('Analytical / Technical');
    expect(classifyReadability(15, 20)).toBe('High Cognitive Density');
  });

  it('extracts salient key terms while filtering stop words', () => {
    const terms = extractKeyTerms(['inclusive', 'design', 'about', 'inclusive', 'reading']);
    expect(terms[0]).toBe('inclusive');
    expect(terms).not.toContain('about');
  });

  it('produces complete deterministic analysis and handles empty text fallback', () => {
    const emptyAnalysis = analyzeDocument('', 220);
    expect(emptyAnalysis.wordCount).toBe(0);
    expect(emptyAnalysis.estimatedMinutes).toBe(0);
    expect(emptyAnalysis.comprehensionQuestion.options).toHaveLength(1);

    const sample =
      'Adaptive interfaces empower diverse readers. Adaptive typography improves comprehension and reduces visual fatigue across devices.';
    const analysis = analyzeDocument(sample, 200);
    expect(analysis.wordCount).toBe(15);
    expect(analysis.sentenceCount).toBe(2);
    expect(analysis.estimatedMinutes).toBe(1);
    expect(analysis.keyTerms).toContain('adaptive');
    expect(analysis.takeaways.length).toBeGreaterThan(0);
    expect(analysis.comprehensionQuestion.options.length).toBeGreaterThanOrEqual(2);
    expect(
      analysis.comprehensionQuestion.options[analysis.comprehensionQuestion.correctIndex],
    ).toBeDefined();
  });
});
