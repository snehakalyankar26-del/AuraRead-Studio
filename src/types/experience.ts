/**
 * Supported visual surface themes tuned for WCAG 2.2 AA contrast.
 */
export type ThemeMode = 'light' | 'sepia' | 'sage' | 'dark';

/**
 * Supported font stacks tailored for reading ergonomics.
 */
export type FontFamilyOption = 'sans' | 'serif' | 'mono' | 'humanist';

/**
 * Active presentation mode inside the reading workspace.
 */
export type ReadingMode = 'editorial' | 'kinetic';

/**
 * Procedural Web Audio soundscape options synthesized locally on-device.
 */
export type SoundscapeType = 'none' | 'pinkNoise' | 'binauralFocus' | 'warmDrone';

/**
 * Built-in neuro-inclusive sensory preset identifiers plus user-edited custom state.
 */
export type SensoryProfileId =
  | 'focusFlow'
  | 'dyslexiaEase'
  | 'lowStimulation'
  | 'highContrastNight'
  | 'custom';

/**
 * Complete sensory and pacing configuration persisted and exported by the user.
 */
export interface SensoryPreferences {
  readonly profileId: SensoryProfileId;
  readonly theme: ThemeMode;
  readonly fontFamily: FontFamilyOption;
  readonly fontSizePx: number;
  readonly lineHeight: number;
  readonly letterSpacingEm: number;
  readonly measureCh: number;
  readonly anchorHighlight: boolean;
  readonly focusSpotlight: boolean;
  readonly wordsPerMinute: number;
  readonly chunkSize: number;
}

/**
 * Metadata and text payload for a curated built-in reading passage.
 */
export interface CuratedPassage {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly summary: string;
  readonly content: string;
}

/**
 * Word split into bolded saccade anchor prefix and plain suffix.
 */
export interface BionicWordSegments {
  readonly prefix: string;
  readonly suffix: string;
  readonly trailingSpace: string;
}

/**
 * Deterministic comprehension self-check generated from the active document.
 */
export interface ComprehensionQuestion {
  readonly prompt: string;
  readonly options: readonly string[];
  readonly correctIndex: number;
  readonly explanation: string;
}

/**
 * On-device readability, rhythm, and concept extraction summary.
 */
export interface ReadabilityAnalysis {
  readonly wordCount: number;
  readonly sentenceCount: number;
  readonly paragraphCount: number;
  readonly estimatedMinutes: number;
  readonly readabilityScore: number;
  readonly readabilityLabel: string;
  readonly averageSentenceLength: number;
  readonly keyTerms: readonly string[];
  readonly takeaways: readonly string[];
  readonly comprehensionQuestion: ComprehensionQuestion;
}
