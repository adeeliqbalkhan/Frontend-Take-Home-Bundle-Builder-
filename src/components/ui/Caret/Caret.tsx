import { cx } from '@/lib/cx';
import styles from './Caret.module.css';

export interface CaretProps {
  direction: 'up' | 'down';
  className?: string;
}

/** The small filled triangle used as the accordion state indicator. */
export function Caret({ direction, className }: CaretProps) {
  return (
    <svg
      viewBox="0 0 10 6"
      aria-hidden="true"
      focusable="false"
      className={cx(styles.caret, direction === 'up' && styles.up, className)}
    >
      <path d="M0.5 0.5h9L5 5.5z" fill="currentColor" />
    </svg>
  );
}
