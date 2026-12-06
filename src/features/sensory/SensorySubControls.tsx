import { useId } from 'react';
import { FONT_LABELS, SENSORY_PRESETS, THEME_LABELS } from '../../constants/sensoryPresets';
import type {
  FontFamilyOption,
  SensoryPreferences,
  SensoryProfileId,
  ThemeMode,
} from '../../types/experience';
import { joinClasses } from '../../utils/classNames';
import styles from './SensoryControlPanel.module.css';

function SelectOptions<T extends string>({ options }: { readonly options: Record<T, string> }) {
  return (
    <>
      {(Object.keys(options) as T[]).map((key) => (
        <option key={key} value={key}>
          {options[key]}
        </option>
      ))}
    </>
  );
}

function LabeledSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  readonly label: string;
  readonly value: T;
  readonly options: Record<T, string>;
  readonly onChange: (nextValue: T) => void;
}) {
  const id = useId();
  return (
    <div className={styles.fieldGroup}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className={styles.select}
        value={value}
        onChange={(e) => {
          onChange(e.target.value as T);
        }}
      >
        <SelectOptions options={options} />
      </select>
    </div>
  );
}

function ProfileChip({
  label,
  active,
  onClick,
}: {
  readonly label: string;
  readonly active: boolean;
  readonly onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={joinClasses(styles.presetButton, active && styles.presetButtonActive)}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

/**
 * One-click neuro-inclusive sensory profile buttons.
 */
export function ProfileGrid({
  activeProfileId,
  onSelectProfile,
}: {
  readonly activeProfileId: SensoryProfileId;
  readonly onSelectProfile: (presetId: Exclude<SensoryProfileId, 'custom'>) => void;
}) {
  return (
    <div>
      <h3 className={styles.subheading}>Neuro-Inclusive Profiles</h3>
      <div className={styles.presetGrid}>
        {SENSORY_PRESETS.map((preset) => (
          <ProfileChip
            key={preset.id}
            label={preset.label}
            active={activeProfileId === preset.id}
            onClick={() => {
              onSelectProfile(preset.id);
            }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Dropdown selectors for color surface theme and reading typeface.
 */
export function SurfaceAndFontSelects({
  theme,
  fontFamily,
  onChangeTheme,
  onChangeFont,
}: {
  readonly theme: ThemeMode;
  readonly fontFamily: FontFamilyOption;
  readonly onChangeTheme: (theme: ThemeMode) => void;
  readonly onChangeFont: (font: FontFamilyOption) => void;
}) {
  return (
    <div className={styles.selectGrid}>
      <LabeledSelect
        label="Color Surface"
        value={theme}
        options={THEME_LABELS}
        onChange={onChangeTheme}
      />
      <LabeledSelect
        label="Typeface"
        value={fontFamily}
        options={FONT_LABELS}
        onChange={onChangeFont}
      />
    </div>
  );
}

function ToggleChip({
  label,
  enabled,
  onClick,
}: {
  readonly label: string;
  readonly enabled: boolean;
  readonly onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={enabled}
      className={joinClasses(styles.toggleButton, enabled && styles.toggleButtonActive)}
      onClick={onClick}
    >
      {label}: {enabled ? 'On' : 'Off'}
    </button>
  );
}

/**
 * Toggle buttons for saccade anchor highlights and paragraph focus spotlight.
 */
export function FeatureToggles({
  preferences,
  onToggle,
}: {
  readonly preferences: SensoryPreferences;
  readonly onToggle: (key: 'anchorHighlight' | 'focusSpotlight', value: boolean) => void;
}) {
  const items: ReadonlyArray<{ key: 'anchorHighlight' | 'focusSpotlight'; label: string }> = [
    { key: 'anchorHighlight', label: 'Anchor Highlights' },
    { key: 'focusSpotlight', label: 'Focus Spotlight' },
  ];
  return (
    <div className={styles.toggleRow}>
      {items.map((item) => (
        <ToggleChip
          key={item.key}
          label={item.label}
          enabled={preferences[item.key]}
          onClick={() => {
            onToggle(item.key, !preferences[item.key]);
          }}
        />
      ))}
    </div>
  );
}
