import {
  findVariant,
  getDefaultVariantId,
  hasVariants,
  toLineKey,
  type CatalogIndex,
  type LineKey,
} from '@/lib/catalog';
import { fromCents, toCents } from '@/lib/money';
import type { Category, Product, Step, Variant, VariantId } from '@/types/catalog';
import type { ConfiguratorState } from './types';

/* ------------------------------------------------------------------ */
/* Product-level selectors                                             */
/* ------------------------------------------------------------------ */

export const selectActiveVariantId = (
  state: ConfiguratorState,
  product: Product,
): VariantId | undefined =>
  hasVariants(product)
    ? (findVariant(product, state.activeVariants[product.id])?.id ?? getDefaultVariantId(product))
    : undefined;

export const selectLineQuantity = (
  state: ConfiguratorState,
  productId: string,
  variantId?: VariantId,
): number => state.quantities[toLineKey(productId, variantId)] ?? 0;

/** Total quantity across every variant of a product. */
export const selectProductQuantity = (state: ConfiguratorState, product: Product): number => {
  const variantIds = hasVariants(product) ? product.variants.map((v) => v.id) : [undefined];
  return variantIds.reduce((sum, variantId) => sum + selectLineQuantity(state, product.id, variantId), 0);
};

/** Number of distinct products in the step with at least one unit selected. */
export const selectStepSelectedCount = (
  state: ConfiguratorState,
  index: CatalogIndex,
  step: Step,
): number =>
  (index.productsByCategory.get(step.categoryId) ?? []).filter(
    (product) => selectProductQuantity(state, product) > 0,
  ).length;

/* ------------------------------------------------------------------ */
/* Summary selectors                                                   */
/* ------------------------------------------------------------------ */

export interface SummaryLine {
  key: LineKey;
  product: Product;
  variant?: Variant;
  quantity: number;
  /** Line total at the active price. */
  total: number;
  /** Line total at the compare-at price, when it is higher than `total`. */
  compareAtTotal?: number;
  /** True when several variants of the same product are in the summary. */
  showVariantLabel: boolean;
}

export interface SummaryGroup {
  category: Category;
  lines: SummaryLine[];
}

export interface SummaryTotals {
  /** Sum of active line prices (excluding shipping). */
  subtotal: number;
  /** Sum of compare-at line prices (excluding shipping). */
  compareAtSubtotal: number;
  shippingCost: number;
  shippingCompareAt: number;
  /** Amount due: subtotal + shipping. */
  total: number;
  /** Compare-at subtotal minus the active subtotal. */
  savings: number;
  /** "As low as" monthly financing amount. */
  monthly: number;
  itemCount: number;
}

export interface Summary {
  groups: SummaryGroup[];
  totals: SummaryTotals;
}

const buildLinesForProduct = (state: ConfiguratorState, product: Product): SummaryLine[] => {
  const variants: (Variant | undefined)[] = hasVariants(product) ? product.variants : [undefined];

  const lines = variants.flatMap((variant): SummaryLine[] => {
    const quantity = selectLineQuantity(state, product.id, variant?.id);
    if (quantity <= 0) return [];
    const unitPrice = product.summaryPrice ?? product.price;
    const unitCompareAt = product.summaryCompareAtPrice ?? product.compareAtPrice;
    const totalCents = toCents(unitPrice) * quantity;
    const compareCents =
      unitCompareAt !== undefined ? toCents(unitCompareAt) * quantity : undefined;
    return [
      {
        key: toLineKey(product.id, variant?.id),
        product,
        variant,
        quantity,
        total: fromCents(totalCents),
        compareAtTotal:
          compareCents !== undefined && compareCents > totalCents ? fromCents(compareCents) : undefined,
        showVariantLabel: false,
      },
    ];
  });

  if (lines.length > 1) lines.forEach((line) => (line.showVariantLabel = true));
  return lines;
};

export const selectSummary = (state: ConfiguratorState, index: CatalogIndex): Summary => {
  const { catalog } = index;

  const groups = catalog.summaryOrder.flatMap((categoryId): SummaryGroup[] => {
    const category = index.categoriesById.get(categoryId);
    if (!category) return [];
    const lines = (index.productsByCategory.get(categoryId) ?? []).flatMap((product) =>
      buildLinesForProduct(state, product),
    );
    return lines.length > 0 ? [{ category, lines }] : [];
  });

  let subtotalCents = 0;
  let compareCents = 0;
  let itemCount = 0;
  for (const line of groups.flatMap((group) => group.lines)) {
    subtotalCents += toCents(line.total);
    compareCents += toCents(line.compareAtTotal ?? line.total);
    itemCount += line.quantity;
  }

  const { shipping, financing } = catalog;
  const shippingCompareAtCents = toCents(shipping.price);
  const shippingCents =
    itemCount === 0 || subtotalCents >= toCents(shipping.freeShippingThreshold)
      ? 0
      : shippingCompareAtCents;
  const totalCents = subtotalCents + shippingCents;
  const months = Math.max(1, financing.termMonths);
  const monthlyCents =
    financing.monthlyRate !== undefined
      ? Math.round(totalCents * financing.monthlyRate)
      : Math.ceil(totalCents / months);

  return {
    groups,
    totals: {
      subtotal: fromCents(subtotalCents),
      compareAtSubtotal: fromCents(compareCents),
      shippingCost: fromCents(shippingCents),
      shippingCompareAt: fromCents(shippingCompareAtCents),
      total: fromCents(totalCents),
      savings: fromCents(Math.max(0, compareCents - subtotalCents)),
      monthly: fromCents(monthlyCents),
      itemCount,
    },
  };
};
