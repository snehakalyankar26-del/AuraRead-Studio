import type { ComprehensionQuestion } from '../types/experience';

const STOP_WORDS = new Set([
  'about',
  'above',
  'after',
  'again',
  'against',
  'among',
  'because',
  'before',
  'being',
  'below',
  'between',
  'could',
  'every',
  'first',
  'found',
  'great',
  'having',
  'however',
  'including',
  'into',
  'itself',
  'large',
  'later',
  'never',
  'often',
  'other',
  'others',
  'should',
  'since',
  'small',
  'still',
  'study',
  'such',
  'their',
  'there',
  'these',
  'thing',
  'things',
  'think',
  'those',
  'though',
  'through',
  'under',
  'until',
  'using',
  'various',
  'where',
  'which',
  'while',
  'within',
  'without',
  'would',
  'years',
]);

const FALLBACK_TERMS: readonly string[] = ['perception', 'cadence', 'attention', 'clarity'];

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

/**
 * Ranks and returns up to three representative takeaway sentences in reading order.
 */
export function selectTakeaways(
  sentences: readonly string[],
  keyTerms: readonly string[],
): readonly string[] {
  if (sentences.length === 0) {
    return ['Add or select a passage to generate deterministic takeaways.'];
  }
  const scored = sentences.map((sentence, index) => {
    const lower = sentence.toLowerCase();
    const hits = keyTerms.reduce((acc, term) => (lower.includes(term) ? acc + 1 : acc), 0);
    return { sentence, score: hits + (index === 0 ? 1 : 0), index };
  });
  return scored
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 3)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence);
}

function buildClozeOptions(answer: string, keyTerms: readonly string[]): readonly string[] {
  const pool = [...keyTerms, ...FALLBACK_TERMS].filter(
    (term) => term.toLowerCase() !== answer.toLowerCase(),
  );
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
  return { options: rotated, correctIndex: rotated.indexOf(answer) };
}

function buildEmptyTextQuestion(): ComprehensionQuestion {
  return {
    prompt: 'Load a multi-sentence passage to unlock an interactive comprehension check.',
    options: ['Ready when text is loaded'],
    correctIndex: 0,
    explanation: 'Comprehension checks are generated locally from your active passage.',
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
    return buildEmptyTextQuestion();
  }
  const termPattern = new RegExp(`\\b${primaryTerm}\\b`, 'i');
  const hostSentence = sentences.find((sentence) => termPattern.test(sentence)) ?? sentences[0];
  if (!hostSentence || !termPattern.test(hostSentence)) {
    return {
      prompt: 'Which recurring concept appears most prominently in this passage?',
      options: buildClozeOptions(primaryTerm, keyTerms),
      correctIndex: 0,
      explanation: `"${primaryTerm}" is the highest-frequency key concept in the current document.`,
    };
  }
  const clozeSentence = hostSentence.replace(termPattern, '______');
  const { options, correctIndex } = rotateOptionsDeterministically(
    buildClozeOptions(primaryTerm, keyTerms),
    hostSentence.length,
  );
  return {
    prompt: `Complete this key sentence from the passage: "${clozeSentence}"`,
    options,
    correctIndex,
    explanation: `In the original passage, "${primaryTerm}" anchors the sentence meaning.`,
  };
}
