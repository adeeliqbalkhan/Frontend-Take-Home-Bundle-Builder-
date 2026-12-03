import { memo } from 'react';
import { getAssetUrl } from '@/assets';
import { Price, QuantityStepper } from '@/components/ui';
import { getProductBadge, getQuantityRules } from '@/lib/catalog';
import { cx } from '@/lib/cx';
import type { Product, SelectionMode, VariantId } from '@/types/catalog';
import { VariantSelector } from '../VariantSelector/VariantSelector';
import styles from './ProductCard.module.css';

export interface ProductCardProps {
  product: Product;
  selectionMode: SelectionMode;
  activeVariantId: VariantId | undefined;
  /** Quantity of the active variant (what the stepper shows). */
  quantity: number;
  /** Quantity across all variants — drives the selected state. */
  totalQuantity: number;
  locale: string;
  currency: string;
  onQuantityChange: (productId: string, variantId: VariantId | undefined, quantity: number) => void;
  onVariantSelect: (productId: string, variantId: VariantId) => void;
  onSelectSingle: (productId: string) => void;
}

function ProductCardComponent({
  product,
  selectionMode,
  activeVariantId,
  quantity,
  totalQuantity,
  locale,
  currency,
  onQuantityChange,
  onVariantSelect,
  onSelectSingle,
}: ProductCardProps) {
  const badge = getProductBadge(product);
  const rules = getQuantityRules(product);
  const selected = totalQuantity > 0;
  const activeVariant = product.variants?.find((variant) => variant.id === activeVariantId);
  const image = activeVariant?.image ?? product.image;
  const titleId = `product-${product.id}-title`;
  const stepperLabel = activeVariant ? `${product.title}, ${activeVariant.label}` : product.title;

  return (
    <article
      className={cx(styles.card, selected && styles.selected, badge && styles.hasBadge)}
      aria-labelledby={titleId}
    >
      {badge && <span className={styles.badge}>{badge}</span>}

      <div className={styles.media}>
        <img
          className={styles.image}
          src={getAssetUrl(image)}
          alt={stepperLabel}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className={styles.body}>
        <h4 id={titleId} className={styles.title}>
          {product.title}
        </h4>

        {(product.description || product.learnMoreUrl) && (
          <p className={styles.description}>
            {product.description}{' '}
            {product.learnMoreUrl && (
              <a
                className={styles.learnMore}
                href={product.learnMoreUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Learn More<span className="visually-hidden"> about {product.title} (opens in a new tab)</span>
              </a>
            )}
          </p>
        )}

        <VariantSelector
          product={product}
          activeVariantId={activeVariantId}
          onSelect={(variantId) => onVariantSelect(product.id, variantId)}
        />

        <div className={styles.purchase}>
          {selectionMode === 'single' ? (
            <button
              type="button"
              className={cx(styles.selectButton, selected && styles.selectButtonActive)}
              aria-pressed={selected}
              onClick={() => onSelectSingle(product.id)}
            >
              {selected ? 'Selected' : 'Select'}
            </button>
          ) : (
            <QuantityStepper
              value={quantity}
              min={rules.min}
              max={rules.max}
              locked={rules.locked}
              label={stepperLabel}
              onChange={(next) => onQuantityChange(product.id, activeVariantId, next)}
            />
          )}

          <Price
            className={styles.price}
            amount={product.price}
            compareAtAmount={product.compareAtPrice}
            suffix={product.priceSuffix}
            freeLabel="FREE"
            locale={locale}
            currency={currency}
          />
        </div>
      </div>
    </article>
  );
}

export const ProductCard = memo(ProductCardComponent);
