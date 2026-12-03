import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';
import styles from './Price.module.css';

export interface PriceProps {
  amount: number;
  compareAtAmount?: number;
  suffix?: string;
  /** Rendered instead of the amount when it is zero (e.g. "FREE"). */
  freeLabel?: string;
  /** `stacked`: compare-at above price. `inline`: side by side. */
  layout?: 'stacked' | 'inline';
  /** `card`: red compare-at + neutral price. `summary`: grey compare-at + brand price. */
  tone?: 'card' | 'summary';
  locale?: string;
  currency?: string;
  className?: string;
}

export function Price({
  amount,
  compareAtAmount,
  suffix = '',
  freeLabel,
  layout = 'stacked',
  tone = 'card',
  locale,
  currency,
  className,
}: PriceProps) {
  const format = (value: number) => formatMoney(value, { locale, currency, suffix });
  const showCompare = compareAtAmount !== undefined && compareAtAmount > amount;
  const current = amount === 0 && freeLabel ? freeLabel : format(amount);

  return (
    <div className={cx(styles.price, styles[layout], styles[tone], className)}>
      {showCompare && (
        <s className={styles.compare}>
          <span className="visually-hidden">Was </span>
          {format(compareAtAmount)}
        </s>
      )}
      <span className={styles.current}>
        {showCompare && <span className="visually-hidden">Now </span>}
        {current}
      </span>
    </div>
  );
}
