import { useId } from 'react';
import styles from './SensoryControlPanel.module.css';

interface RangeControlProps {
  readonly label: string;
  readonly valueDisplay: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly onChange: (nextValue: number) => void;
}

/**
 * Reusable labelled range slider with live numeric readout.
 */
export function RangeControl({
  label,
  valueDisplay,
  value,
  min,
  max,
  step,
  onChange,
}: RangeControlProps) {
  const inputId = useId();
  return (
    <div className={styles.sliderGroup}>
      <div className={styles.sliderHeader}>
        <label className={styles.label} htmlFor={inputId}>
          {label}
        </label>
        <span className={styles.readout}>{valueDisplay}</span>
      </div>
      <input
        id={inputId}
        className={styles.rangeInput}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
      />
    </div>
  );
}
