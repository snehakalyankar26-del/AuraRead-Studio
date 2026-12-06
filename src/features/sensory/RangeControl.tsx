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
export function RangeControl(props: RangeControlProps) {
  const inputId = useId();
  return (
    <div className={styles.sliderGroup}>
      <div className={styles.sliderHeader}>
        <label className={styles.label} htmlFor={inputId}>
          {props.label}
        </label>
        <span className={styles.readout}>{props.valueDisplay}</span>
      </div>
      <input
        id={inputId}
        className={styles.rangeInput}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => {
          props.onChange(Number(e.target.value));
        }}
      />
    </div>
  );
}
