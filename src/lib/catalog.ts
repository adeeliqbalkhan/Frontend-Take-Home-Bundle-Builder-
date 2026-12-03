import type {
  Catalog,
  Category,
  CategoryId,
  Product,
  ProductId,
  Step,
  StepId,
  Variant,
  VariantId,
} from '@/types/catalog';
import { discountPercent } from '@/lib/money';

export const DEFAULT_MAX_QUANTITY = 10;

/**
 * Pre-computed lookups over the raw catalog so components and selectors never
 * have to scan arrays on every render.
 */
export interface CatalogIndex {
  catalog: Catalog;
  productsById: ReadonlyMap<ProductId, Product>;
  productsByCategory: ReadonlyMap<CategoryId, readonly Product[]>;
  categoriesById: ReadonlyMap<CategoryId, Category>;
  stepsById: ReadonlyMap<StepId, Step>;
}

export const createCatalogIndex = (catalog: Catalog): CatalogIndex => {
  const productsById = new Map<ProductId, Product>();
  const productsByCategory = new Map<CategoryId, Product[]>();

  for (const product of catalog.products) {
    productsById.set(product.id, product);
    const bucket = productsByCategory.get(product.categoryId) ?? [];
    bucket.push(product);
    productsByCategory.set(product.categoryId, bucket);
  }

  return {
    catalog,
    productsById,
    productsByCategory,
    categoriesById: new Map(catalog.categories.map((category) => [category.id, category])),
    stepsById: new Map(catalog.steps.map((step) => [step.id, step])),
  };
};

/* ------------------------------------------------------------------ */
/* Product helpers                                                     */
/* ------------------------------------------------------------------ */

export const hasVariants = (product: Product): product is Product & { variants: Variant[] } =>
  Array.isArray(product.variants) && product.variants.length > 0;

export const findVariant = (product: Product, variantId?: VariantId): Variant | undefined =>
  variantId ? product.variants?.find((variant) => variant.id === variantId) : undefined;

export const getDefaultVariantId = (product: Product): VariantId | undefined => {
  if (!hasVariants(product)) return undefined;
  return findVariant(product, product.defaultVariantId)?.id ?? product.variants[0]?.id;
};

export interface ResolvedQuantityRules {
  min: number;
  max: number;
  locked: boolean;
}

export const getQuantityRules = (product: Product): ResolvedQuantityRules => {
  const min = Math.max(0, product.quantity?.min ?? 0);
  const max = Math.max(min, product.quantity?.max ?? DEFAULT_MAX_QUANTITY);
  return { min, max, locked: Boolean(product.quantity?.locked) };
};

export const clampQuantity = (product: Product, quantity: number): number => {
  const { min, max } = getQuantityRules(product);
  if (!Number.isFinite(quantity)) return min;
  return Math.min(max, Math.max(min, Math.trunc(quantity)));
};

/** Badge copy for a product: explicit badge wins, otherwise "Save N%" when discounted. */
export const getProductBadge = (product: Product): string | null => {
  if (product.badge !== undefined) return product.badge;
  const percent = discountPercent(product.price, product.compareAtPrice);
  return percent > 0 ? `Save ${percent}%` : null;
};

/* ------------------------------------------------------------------ */
/* Line keys                                                           */
/* ------------------------------------------------------------------ */

const LINE_KEY_SEPARATOR = '::';
const NO_VARIANT = '_';

/** A "line" is a product + variant pair; each line has its own quantity. */
export type LineKey = `${ProductId}${typeof LINE_KEY_SEPARATOR}${string}`;

export const toLineKey = (productId: ProductId, variantId?: VariantId): LineKey =>
  `${productId}${LINE_KEY_SEPARATOR}${variantId ?? NO_VARIANT}`;

export const parseLineKey = (key: string): { productId: ProductId; variantId?: VariantId } => {
  const index = key.lastIndexOf(LINE_KEY_SEPARATOR);
  if (index === -1) return { productId: key };
  const productId = key.slice(0, index);
  const variantId = key.slice(index + LINE_KEY_SEPARATOR.length);
  return variantId === NO_VARIANT ? { productId } : { productId, variantId };
};

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

/**
 * Lightweight referential-integrity check for catalog data. Throws a descriptive
 * error rather than letting a malformed payload surface as a broken UI.
 */
export const assertValidCatalog = (catalog: Catalog): void => {
  const errors: string[] = [];
  const categoryIds = new Set(catalog.categories.map((category) => category.id));
  const productIds = new Set<string>();

  for (const step of catalog.steps) {
    if (!categoryIds.has(step.categoryId)) {
      errors.push(`Step "${step.id}" references unknown category "${step.categoryId}".`);
    }
  }

  for (const product of catalog.products) {
    if (productIds.has(product.id)) errors.push(`Duplicate product id "${product.id}".`);
    productIds.add(product.id);
    if (!categoryIds.has(product.categoryId)) {
      errors.push(`Product "${product.id}" references unknown category "${product.categoryId}".`);
    }
    if (product.defaultVariantId && !findVariant(product, product.defaultVariantId)) {
      errors.push(`Product "${product.id}" has unknown default variant "${product.defaultVariantId}".`);
    }
  }

  for (const line of catalog.seed.lines) {
    const product = catalog.products.find((candidate) => candidate.id === line.productId);
    if (!product) {
      errors.push(`Seed line references unknown product "${line.productId}".`);
    } else if (hasVariants(product) && !findVariant(product, line.variantId)) {
      errors.push(`Seed line for "${line.productId}" needs a valid variant id.`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Invalid catalog:\n- ${errors.join('\n- ')}`);
  }
};
