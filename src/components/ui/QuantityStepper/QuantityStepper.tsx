import { cx } from '@/lib/cx';
import styles from './QuantityStepper.module.css';

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Disables both controls (e.g. a required item whose quantity is fixed). */
  locked?: boolean;
  /** Accessible name of the thing being counted, e.g. "Wyze Cam v4, White". */
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}

const MinusIcon = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M2.5 6h7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const PlusIcon = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M2.5 6h7M6 2.5v7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  locked = false,
  label,
  size = 'md',
  className,
}: QuantityStepperProps) {
  const canDecrement = !locked && value > min;
  const canIncrement = !locked && value < max;

  return (
    <div
      className={cx(styles.stepper, styles[size], locked && styles.locked, className)}
      role="group"
      aria-label={`Quantity for ${label}`}
    >
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(value - 1)}
        disabled={!canDecrement}
        aria-label={`Decrease quantity of ${label}`}
      >
        <MinusIcon />
      </button>
      <output className={styles.value} aria-live="polite" aria-atomic="true">
        {value}
      </output>
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(value + 1)}
        disabled={!canIncrement}
        aria-label={`Increase quantity of ${label}`}
      >
        <PlusIcon />
      </button>
    </div>
  );
}
