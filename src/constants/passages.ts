import type { CuratedPassage } from '../types/experience';

/**
 * Built-in offline reading passages demonstrating adaptive multimodal rendering.
 */
export const CURATED_PASSAGES: readonly CuratedPassage[] = [
  {
    id: 'neuro-inclusive-interfaces',
    title: 'Designing Neuro-Inclusive Digital Experiences',
    category: 'Digital Accessibility',
    summary:
      'How adaptive typography, focus spotlights, and user-controlled pacing replace one-size-fits-all screens.',
    content: [
      'Most digital interfaces assume every reader processes dense visual grids in the exact same way. Yet human perception varies widely across attention span, visual crowding sensitivity, and reading rhythm.',
      'Next-generation digital experiences treat presentation as a living, adaptable layer rather than a rigid stylesheet. Widening letter tracking and line height reduces lateral masking, while subtle word-stem anchors help eyes lock cleanly onto each fixation point.',
      'Equally important is sensory agency. Giving people a quiet spotlight over one paragraph at a time, keyboard-first navigation, and calm ambient audio lets them regulate cognitive load without leaving the document.',
      'When accessibility, privacy, and craftsmanship work together on-device, inclusive design stops being an afterthought and becomes the foundation of extraordinary software.',
    ].join('\n\n'),
  },
  {
    id: 'cognitive-rhythm-focus',
    title: 'Cognitive Rhythm and Kinetic Attention',
    category: 'Human-Computer Interaction',
    summary:
      'Understanding saccadic pacing, chunked streams, and intentional pauses in modern reading tools.',
    content: [
      'Continuous scrolling often pulls readers into shallow skimming because peripheral paragraphs compete for visual attention. Controlled pacing counters this drift by matching information delivery to working memory.',
      'In a guided stream mode, displaying one to three words per beat eliminates horizontal eye sweeps and lets readers sustain comprehension at their own chosen cadence. Crucially, the learner remains in control: pausing, rewinding, or shifting tempo must feel effortless on both keyboard and touch screens.',
      'Motion should never overwhelm. Respecting reduced-motion preferences ensures that pacing feels crisp and grounded rather than disorienting, proving that kinetic clarity and sensory calm belong together.',
    ].join('\n\n'),
  },
  {
    id: 'offline-resilient-intelligence',
    title: 'Offline-First Intelligence at the Edge',
    category: 'Resilient Architecture',
    summary:
      'Why deterministic client-side analysis delivers instant feedback with zero latency or data exposure.',
    content: [
      'Modern web applications frequently send every keystroke to remote servers even when local computation can deliver immediate insight. Deterministic client-side engines compute readability metrics, extract domain concepts, and surface comprehension prompts right inside the browser.',
      'Because no personal notes ever leave the device, educators, researchers, and students gain instant feedback even on airplanes or restricted networks. Strict schema validation and input sanitization keep saved presets safe and portable across sessions.',
      'Fast, private, and offline-capable software demonstrates that thoughtful engineering elevates both trust and user delight.',
    ].join('\n\n'),
  },
];
