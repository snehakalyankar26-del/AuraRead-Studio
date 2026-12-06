import { VALIDATION_LIMITS } from '../../constants/validationLimits';
import type { SensoryPreferences } from '../../types/experience';
import { RangeControl } from './RangeControl';
import styles from './SensoryControlPanel.module.css';

interface TypographySlidersProps {
  readonly preferences: SensoryPreferences;
  readonly onUpdatePreference: <K extends keyof Omit<SensoryPreferences, 'profileId'>>(
    key: K,
    value: SensoryPreferences[K],
  ) => void;
}

type NumericPreferenceKey =
  'fontSizePx' | 'lineHeight' | 'letterSpacingEm' | 'wordsPerMinute' | 'chunkSize';

interface SliderSpec {
  readonly key: NumericPreferenceKey;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly format: (value: number) => string;
}

const SLIDER_SPECS: readonly SliderSpec[] = [
  {
    key: 'fontSizePx',
    label: 'Font Size',
    min: VALIDATION_LIMITS.MIN_FONT_SIZE_PX,
    max: VALIDATION_LIMITS.MAX_FONT_SIZE_PX,
    step: 1,
    format: (value) => `${String(value)} px`,
  },
  {
    key: 'lineHeight',
    label: 'Line Height',
    min: VALIDATION_LIMITS.MIN_LINE_HEIGHT,
    max: VALIDATION_LIMITS.MAX_LINE_HEIGHT,
    step: 0.05,
    format: (value) => value.toFixed(2),
  },
  {
    key: 'letterSpacingEm',
    label: 'Letter Tracking',
    min: VALIDATION_LIMITS.MIN_LETTER_SPACING_EM,
    max: VALIDATION_LIMITS.MAX_LETTER_SPACING_EM,
    step: 0.01,
    format: (value) => `${value.toFixed(2)} em`,
  },
  {
    key: 'wordsPerMinute',
    label: 'Stream Pace',
    min: VALIDATION_LIMITS.MIN_WPM,
    max: VALIDATION_LIMITS.MAX_WPM,
    step: 10,
    format: (value) => `${String(value)} WPM`,
  },
  {
    key: 'chunkSize',
    label: 'Words Per Beat',
    min: VALIDATION_LIMITS.MIN_CHUNK_SIZE,
    max: VALIDATION_LIMITS.MAX_CHUNK_SIZE,
    step: 1,
    format: (value) => String(value),
  },
];

/**
 * Data-driven typography and kinetic pacing sliders for sensory tuning.
 */
export function TypographySliders({ preferences, onUpdatePreference }: TypographySlidersProps) {
  return (
    <div className={styles.sliders}>
      {SLIDER_SPECS.map((spec) => {
        const currentValue = preferences[spec.key];
        return (
          <RangeControl
            key={spec.key}
            label={spec.label}
            valueDisplay={spec.format(currentValue)}
            value={currentValue}
            min={spec.min}
            max={spec.max}
            step={spec.step}
            onChange={(value) => {
              onUpdatePreference(spec.key, value);
            }}
          />
        );
      })}
    </div>
  );
}
