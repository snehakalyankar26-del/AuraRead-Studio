import type { ComprehensionQuestion, ReadabilityAnalysis } from '../types/experience';
import { sanitizeDocumentText, splitIntoParagraphs, splitIntoWords } from './sanitizeText';

const STOP_WORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'among', 'because', 'before',
  'being', 'below', 'between', 'could', 'every', 'first', 'found', 'great',
  'having', 'however', 'including', 'into', 'itself', 'large', 'later', 'never',
  'often', 'other', 'others', 'should', 'since', 'small', 'still', 'study',
  'such', 'their', 'there', 'these', 'thing', 'things', 'think', 'those',
  'though', 'through', 'under', 'until', 'using', 'various', 'where', 'which',
  'while', 'within', 'without', 'would', 'years',
]);

const FALLBACK_TERMS: readonly string[] = [
  'perception',
  'cadence',
  'attention',
  'clarity',
];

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
 * Extracts top salient domain terms from normalized word tokens.
 */
export function extractKeyTerms(words: readonly string[], limit = 5): readonly string[] {
  const counts = new Map<string, number>();
  for (const raw of words) {
    const clean = raw.toLowerCase().replace(/[^a-z]/g, '');
    if (clean.length < 5 || STOP_WORDS.has(clean)) {
      continue;
    }
    counts.set(clean, (counts.get(clean) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .slice(0, limit)
    .map(([term]) => term);
}

function selectTakeaways(
  sentences: readonly string[],
  keyTerms: readonly string[],
): readonly string[] {
  if (sentences.length === 0) {
    return ['Add or select a passage to generate deterministic takeaways.'];
  }
  const scored = sentences.map((sentence, index) => {
    const lower = sentence.toLowerCase();
    const hits = keyTerms.reduce((acc, term) => (lower.includes(term) ? acc + 1 : acc), 0);
    const positionBonus = index === 0 ? 1 : 0;
    return { sentence, score: hits + positionBonus, index };
  });
  return scored
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 3)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence);
}

function buildClozeOptions(answer: string, keyTerms: readonly string[]): readonly string[] {
  const pool = [...keyTerms, ...FALLBACK_TERMS]
    .filter((term) => term.toLowerCase() !== answer.toLowerCase());
  const distractors: string[] = [];
  for (const candidate of pool) {
    if (!distractors.includes(candidate)) {
      distractors.push(candidate);
    }
    if (distractors.length === 2) {
      break;
    }
  }
  return [answer, ...distractors];
}

function rotateOptionsDeterministically(
  options: readonly string[],
  seed: number,
): { options: readonly string[]; correctIndex: number } {
  const answer = options[0] ?? 'clarity';
  const shift = seed % options.length;
  const rotated = options.map((_, idx) => options[(idx + shift) % options.length] ?? answer);
  return {
    options: rotated,
    correctIndex: rotated.indexOf(answer),
  };
}

/**
 * Generates an offline deterministic comprehension prompt grounded in the active text.
 */
export function buildComprehensionQuestion(
  sentences: readonly string[],
  keyTerms: readonly string[],
): ComprehensionQuestion {
  const primaryTerm = keyTerms[0];
  if (!primaryTerm || sentences.length === 0) {
    return {
      prompt: 'Load a multi-sentence passage to unlock an interactive comprehension check.',
      options: ['Ready when text is loaded'],
      correctIndex: 0,
      explanation: 'Comprehension checks are generated locally from your active passage.',
    };
  }

  const termPattern = new RegExp(`\\b${primaryTerm}\\b`, 'i');
  const hostSentence = sentences.find((sentence) => termPattern.test(sentence)) ?? sentences[0];
  if (!hostSentence || !termPattern.test(hostSentence)) {
    return {
      prompt: `Which recurring concept appears most prominently in this passage?`,
      options: buildClozeOptions(primaryTerm, keyTerms),
      correctIndex: 0,
      explanation: `"${primaryTerm}" is the highest-frequency key concept in the current document.`,
    };
  }

  const clozeSentence = hostSentence.replace(termPattern, '______');
  const rawOptions = buildClozeOptions(primaryTerm, keyTerms);
  const { options, correctIndex } = rotateOptionsDeterministically(rawOptions, hostSentence.length);
  return {
    prompt: `Complete this key sentence from the passage: "${clozeSentence}"`,
    options,
    correctIndex,
    explanation: `In the original passage, "${primaryTerm}" anchors the sentence meaning.`,
  };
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
