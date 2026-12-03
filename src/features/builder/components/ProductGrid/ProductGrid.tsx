import { useConfigurator, selectActiveVariantId, selectLineQuantity, selectProductQuantity } from '@/features/configurator';
import type { Step } from '@/types/catalog';
import { ProductCard } from '../ProductCard/ProductCard';
import styles from './ProductGrid.module.css';

interface ProductGridProps {
  step: Step;
}

/** Renders every product of the step's category from catalog data. */
export function ProductGrid({ step }: ProductGridProps) {
  const { index, state, actions } = useConfigurator();
  const products = index.productsByCategory.get(step.categoryId) ?? [];
  const { locale, currency } = index.catalog;

  if (products.length === 0) {
    return <p className={styles.empty}>No products are available for this step yet.</p>;
  }

  return (
    <ul className={styles.grid}>
      {products.map((product) => {
        const activeVariantId = selectActiveVariantId(state, product);
        return (
          <li key={product.id} className={styles.cell}>
            <ProductCard
              product={product}
              selectionMode={step.selectionMode}
              activeVariantId={activeVariantId}
              quantity={selectLineQuantity(state, product.id, activeVariantId)}
              totalQuantity={selectProductQuantity(state, product)}
              locale={locale}
              currency={currency}
              onQuantityChange={actions.setQuantity}
              onVariantSelect={actions.selectVariant}
              onSelectSingle={actions.selectSingle}
            />
          </li>
        );
      })}
    </ul>
  );
}
