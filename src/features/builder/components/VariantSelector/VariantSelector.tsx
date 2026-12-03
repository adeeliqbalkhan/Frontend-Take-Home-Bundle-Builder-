import { getAssetUrl } from '@/assets';
import { cx } from '@/lib/cx';
import type { Product, VariantId } from '@/types/catalog';
import styles from './VariantSelector.module.css';

interface VariantSelectorProps {
  product: Product;
  activeVariantId: VariantId | undefined;
  onSelect: (variantId: VariantId) => void;
}

/**
 * Colour chips for a product. Selecting a chip only changes which variant the
 * card's stepper is bound to — every variant keeps its own quantity.
 */
export function VariantSelector({ product, activeVariantId, onSelect }: VariantSelectorProps) {
  const variants = product.variants ?? [];
  if (variants.length === 0) return null;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const current = Math.max(0, variants.findIndex((v) => v.id === activeVariantId));
    const next = variants[(current + step + variants.length) % variants.length];
    if (!next) return;
    onSelect(next.id);
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons[variants.indexOf(next)]?.focus();
  };

  return (
    <div
      className={styles.selector}
      role="radiogroup"
      aria-label={`${product.title} colour`}
      onKeyDown={handleKeyDown}
    >
      {variants.map((variant) => {
        const active = variant.id === activeVariantId;
        return (
          <button
            key={variant.id}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            className={cx(styles.chip, active && styles.active)}
            onClick={() => onSelect(variant.id)}
          >
            <span className={styles.swatch} style={{ backgroundColor: variant.swatch }} aria-hidden="true">
              {variant.image && <img src={getAssetUrl(variant.image)} alt="" loading="lazy" />}
            </span>
            <span className={styles.label}>{variant.label}</span>
          </button>
        );
      })}
    </div>
  );
}
