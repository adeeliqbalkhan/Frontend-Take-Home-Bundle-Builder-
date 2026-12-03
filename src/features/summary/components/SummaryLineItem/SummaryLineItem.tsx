import { memo } from 'react';
import { getAssetUrl } from '@/assets';
import { Price, QuantityStepper } from '@/components/ui';
import type { SummaryLine } from '@/features/configurator';
import { getQuantityRules } from '@/lib/catalog';
import { cx } from '@/lib/cx';
import type { VariantId } from '@/types/catalog';
import styles from './SummaryLineItem.module.css';

interface SummaryLineItemProps {
  line: SummaryLine;
  /** Subscription-style lines (the plan) have no quantity control. */
  variant?: 'product' | 'plan';
  locale: string;
  currency: string;
  onQuantityChange: (productId: string, variantId: VariantId | undefined, quantity: number) => void;
}

const renderTitle = (title: string, accent?: string) => {
  if (!accent || !title.includes(accent)) return title;
  const [before, after] = title.split(accent);
  return (
    <>
      {before}
      <span className={styles.accent}>{accent}</span>
      {after}
    </>
  );
};

function SummaryLineItemComponent({
  line,
  variant = 'product',
  locale,
  currency,
  onQuantityChange,
}: SummaryLineItemProps) {
  const { product, variant: productVariant, quantity } = line;
  const rules = getQuantityRules(product);
  const title = product.summaryTitle ?? product.title;
  const accessibleName = productVariant ? `${title}, ${productVariant.label}` : title;
  const image = productVariant?.image ?? product.summaryImage ?? product.image;

  if (variant === 'plan') {
    return (
      <li className={cx(styles.line, styles.plan)}>
        <img className={styles.planLogo} src={getAssetUrl(image)} alt="" aria-hidden="true" />
        <span className={styles.planName}>{renderTitle(title, product.titleAccent)}</span>
        <Price
          className={styles.price}
          tone="summary"
          amount={line.total}
          compareAtAmount={line.compareAtTotal}
          suffix={product.priceSuffix}
          freeLabel="FREE"
          locale={locale}
          currency={currency}
        />
      </li>
    );
  }

  return (
    <li className={styles.line}>
      <span className={styles.thumb}>
        <img src={getAssetUrl(image)} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      </span>
      <span className={styles.name}>
        {title}
        {line.showVariantLabel && productVariant && (
          <span className={styles.variantLabel}>{productVariant.label}</span>
        )}
      </span>
      <QuantityStepper
        className={styles.stepper}
        size="sm"
        value={quantity}
        min={rules.locked ? rules.min : 0}
        max={rules.max}
        locked={rules.locked}
        label={accessibleName}
        onChange={(next) => onQuantityChange(product.id, productVariant?.id, next)}
      />
      <Price
        className={styles.price}
        tone="summary"
        amount={line.total}
        compareAtAmount={line.compareAtTotal}
        suffix={product.priceSuffix}
        freeLabel="FREE"
        locale={locale}
        currency={currency}
      />
    </li>
  );
}

export const SummaryLineItem = memo(SummaryLineItemComponent);
