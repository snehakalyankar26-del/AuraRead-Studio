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

/**
 * Grouped typography and kinetic pacing sliders for sensory tuning.
 */
export function TypographySliders({ preferences, onUpdatePreference }: TypographySlidersProps) {
  return (
    <div className={styles.sliders}>
      <RangeControl
        label="Font Size"
        valueDisplay={`${String(preferences.fontSizePx)} px`}
        value={preferences.fontSizePx}
        min={VALIDATION_LIMITS.MIN_FONT_SIZE_PX}
        max={VALIDATION_LIMITS.MAX_FONT_SIZE_PX}
        step={1}
        onChange={(value) => {
          onUpdatePreference('fontSizePx', value);
        }}
      />
      <RangeControl
        label="Line Height"
        valueDisplay={preferences.lineHeight.toFixed(2)}
        value={preferences.lineHeight}
        min={VALIDATION_LIMITS.MIN_LINE_HEIGHT}
        max={VALIDATION_LIMITS.MAX_LINE_HEIGHT}
        step={0.05}
        onChange={(value) => {
          onUpdatePreference('lineHeight', value);
        }}
      />
      <RangeControl
        label="Letter Tracking"
        valueDisplay={`${preferences.letterSpacingEm.toFixed(2)} em`}
        value={preferences.letterSpacingEm}
        min={VALIDATION_LIMITS.MIN_LETTER_SPACING_EM}
        max={VALIDATION_LIMITS.MAX_LETTER_SPACING_EM}
        step={0.01}
        onChange={(value) => {
          onUpdatePreference('letterSpacingEm', value);
        }}
      />
      <RangeControl
        label="Stream Pace"
        valueDisplay={`${String(preferences.wordsPerMinute)} WPM`}
        value={preferences.wordsPerMinute}
        min={VALIDATION_LIMITS.MIN_WPM}
        max={VALIDATION_LIMITS.MAX_WPM}
        step={10}
        onChange={(value) => {
          onUpdatePreference('wordsPerMinute', value);
        }}
      />
      <RangeControl
        label="Words Per Beat"
        valueDisplay={String(preferences.chunkSize)}
        value={preferences.chunkSize}
        min={VALIDATION_LIMITS.MIN_CHUNK_SIZE}
        max={VALIDATION_LIMITS.MAX_CHUNK_SIZE}
        step={1}
        onChange={(value) => {
          onUpdatePreference('chunkSize', value);
        }}
      />
    </div>
  );
}
