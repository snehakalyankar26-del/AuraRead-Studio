import type { ReadabilityAnalysis } from '../types/experience';
import {
  buildComprehensionQuestion,
  extractKeyTerms,
  selectTakeaways,
} from './comprehensionBuilder';
import { sanitizeDocumentText, splitIntoParagraphs, splitIntoWords } from './sanitizeText';

export { extractKeyTerms } from './comprehensionBuilder';

/**
 * Estimates syllable count for a single English word using vowel-cluster rules.
 */
export function countSyllables(rawWord: string): number {
  const cleaned = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  if (cleaned.length === 0) {
    return 0;
  }
  if (cleaned.length <= 3) {
    return 1;
  }
  const withoutSilentEnding = cleaned.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  const normalized = withoutSilentEnding.replace(/^y/, '');
  const vowelMatches = normalized.match(/[aeiouy]{1,2}/g);
  return vowelMatches ? Math.max(1, vowelMatches.length) : 1;
}

/**
 * Computes Flesch Reading Ease clamped to 0..100 for deterministic client scoring.
 */
export function computeFleschReadingEase(
  wordCount: number,
  sentenceCount: number,
  syllableCount: number,
): number {
  if (wordCount === 0 || sentenceCount === 0) {
    return 0;
  }
  const wordsPerSentence = wordCount / sentenceCount;
  const syllablesPerWord = syllableCount / wordCount;
  const rawScore = 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord;
  return Math.max(0, Math.min(100, Math.round(rawScore)));
}

/**
 * Maps a numeric Flesch score into an approachable reading difficulty band.
 */
export function classifyReadability(score: number, wordCount: number): string {
  if (wordCount === 0) {
    return 'No Text Loaded';
  }
  if (score >= 70) {
    return 'Accessible & Clear';
  }
  if (score >= 50) {
    return 'Balanced Editorial';
  }
  if (score >= 30) {
    return 'Analytical / Technical';
  }
  return 'High Cognitive Density';
}

function splitIntoSentences(text: string): readonly string[] {
  const sanitized = sanitizeDocumentText(text).trim();
  if (sanitized.length === 0) {
    return [];
  }
  return sanitized
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

/**
 * Runs complete offline readability, rhythm, and concept analysis on document text.
 */
export function analyzeDocument(rawText: string, wordsPerMinute: number): ReadabilityAnalysis {
  const words = splitIntoWords(rawText);
  const sentences = splitIntoSentences(rawText);
  const paragraphs = splitIntoParagraphs(rawText);
  const wordCount = words.length;
  const sentenceCount = Math.max(sentences.length, wordCount > 0 ? 1 : 0);
  const syllableCount = words.reduce((total, word) => total + countSyllables(word), 0);
  const readabilityScore = computeFleschReadingEase(wordCount, sentenceCount, syllableCount);
  const safeWpm = Math.max(1, wordsPerMinute);
  const estimatedMinutes = wordCount === 0 ? 0 : Math.max(1, Math.ceil(wordCount / safeWpm));
  const keyTerms = extractKeyTerms(words);

  return {
    wordCount,
    sentenceCount,
    paragraphCount: paragraphs.length,
    estimatedMinutes,
    readabilityScore,
    readabilityLabel: classifyReadability(readabilityScore, wordCount),
    averageSentenceLength:
      sentenceCount === 0 ? 0 : Math.round((wordCount / sentenceCount) * 10) / 10,
    keyTerms,
    takeaways: selectTakeaways(sentences, keyTerms),
    comprehensionQuestion: buildComprehensionQuestion(sentences, keyTerms),
  };
}
