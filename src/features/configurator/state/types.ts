import type { ProductId, StepId, VariantId } from '@/types/catalog';
import type { LineKey } from '@/lib/catalog';

/**
 * The shopper's configuration. Intentionally minimal and serialisable: everything
 * else (line items, counts, totals) is derived via selectors.
 */
export interface ConfiguratorState {
  /** Quantity per product/variant line. Lines with a zero quantity are omitted. */
  quantities: Partial<Record<LineKey, number>>;
  /** The variant currently bound to each product card's quantity stepper. */
  activeVariants: Record<ProductId, VariantId>;
  /** The expanded accordion step, or `null` when every step is collapsed. */
  openStepId: StepId | null;
}

export type ConfiguratorAction =
  | { type: 'quantity/set'; productId: ProductId; variantId?: VariantId; quantity: number }
  | { type: 'variant/select'; productId: ProductId; variantId: VariantId }
  | { type: 'product/selectSingle'; productId: ProductId }
  | { type: 'step/toggle'; stepId: StepId }
  | { type: 'step/open'; stepId: StepId | null };
