import {
  clampQuantity,
  findVariant,
  getDefaultVariantId,
  getQuantityRules,
  hasVariants,
  parseLineKey,
  toLineKey,
  type CatalogIndex,
  type LineKey,
} from '@/lib/catalog';
import type { Product, ProductId, VariantId } from '@/types/catalog';
import type { ConfiguratorAction, ConfiguratorState } from './types';

/** Resolve the variant a line refers to, rejecting unknown/missing variants. */
const resolveLineVariant = (
  product: Product,
  variantId: VariantId | undefined,
): { ok: true; variantId?: VariantId } | { ok: false } => {
  if (!hasVariants(product)) return { ok: true };
  const variant = findVariant(product, variantId);
  return variant ? { ok: true, variantId: variant.id } : { ok: false };
};

const writeQuantity = (
  quantities: ConfiguratorState['quantities'],
  key: LineKey,
  quantity: number,
): ConfiguratorState['quantities'] => {
  if ((quantities[key] ?? 0) === quantity) return quantities;
  const next = { ...quantities };
  if (quantity > 0) next[key] = quantity;
  else delete next[key];
  return next;
};

/**
 * Normalises any state (seed, persisted, or hand-built) against the catalog:
 * drops unknown products/variants, clamps quantities, enforces locked items and
 * fills in a default active variant for every product with options.
 */
export const normalizeState = (
  index: CatalogIndex,
  state: Partial<ConfiguratorState>,
): ConfiguratorState => {
  const quantities: ConfiguratorState['quantities'] = {};
  const activeVariants: ConfiguratorState['activeVariants'] = {};

  for (const [rawKey, rawQuantity] of Object.entries(state.quantities ?? {})) {
    const { productId, variantId } = parseLineKey(rawKey);
    const product = index.productsById.get(productId);
    if (!product || typeof rawQuantity !== 'number') continue;
    const resolved = resolveLineVariant(product, variantId);
    if (!resolved.ok) continue;
    const quantity = clampQuantity(product, rawQuantity);
    if (quantity > 0) quantities[toLineKey(product.id, resolved.variantId)] = quantity;
  }

  for (const product of index.catalog.products) {
    const rules = getQuantityRules(product);

    // Required / locked products always carry their minimum quantity.
    if (rules.min > 0 && !hasVariants(product)) {
      const key = toLineKey(product.id);
      quantities[key] = Math.max(quantities[key] ?? 0, rules.min);
    }

    if (hasVariants(product)) {
      const requested = state.activeVariants?.[product.id];
      const active = findVariant(product, requested)?.id ?? getDefaultVariantId(product);
      if (active) activeVariants[product.id] = active;
    }
  }

  const openStepId =
    state.openStepId === null || state.openStepId === undefined
      ? null
      : index.stepsById.has(state.openStepId)
        ? state.openStepId
        : null;

  return { quantities, activeVariants, openStepId };
};

/** The initial state described by the catalog's `seed` block. */
export const createSeedState = (index: CatalogIndex): ConfiguratorState => {
  const { seed } = index.catalog;
  const quantities: ConfiguratorState['quantities'] = {};
  for (const line of seed.lines) {
    quantities[toLineKey(line.productId, line.variantId)] = line.quantity;
  }
  return normalizeState(index, {
    quantities,
    activeVariants: seed.activeVariants,
    openStepId: seed.openStepId,
  });
};

const setQuantity = (
  index: CatalogIndex,
  state: ConfiguratorState,
  productId: ProductId,
  variantId: VariantId | undefined,
  requested: number,
): ConfiguratorState => {
  const product = index.productsById.get(productId);
  if (!product || getQuantityRules(product).locked) return state;
  const resolved = resolveLineVariant(product, variantId);
  if (!resolved.ok) return state;

  const quantities = writeQuantity(
    state.quantities,
    toLineKey(product.id, resolved.variantId),
    clampQuantity(product, requested),
  );
  return quantities === state.quantities ? state : { ...state, quantities };
};

/** Radio-style selection: selects one product and clears its category siblings. */
const selectSingle = (
  index: CatalogIndex,
  state: ConfiguratorState,
  productId: ProductId,
): ConfiguratorState => {
  const product = index.productsById.get(productId);
  if (!product) return state;
  const siblings = index.productsByCategory.get(product.categoryId) ?? [];

  let quantities = state.quantities;
  for (const sibling of siblings) {
    const variantIds = hasVariants(sibling) ? sibling.variants.map((v) => v.id) : [undefined];
    for (const variantId of variantIds) {
      if (sibling.id === product.id) continue;
      quantities = writeQuantity(quantities, toLineKey(sibling.id, variantId), 0);
    }
  }
  const activeVariant = hasVariants(product) ? state.activeVariants[product.id] : undefined;
  quantities = writeQuantity(quantities, toLineKey(product.id, activeVariant), 1);

  return quantities === state.quantities ? state : { ...state, quantities };
};

export const createConfiguratorReducer =
  (index: CatalogIndex) =>
  (state: ConfiguratorState, action: ConfiguratorAction): ConfiguratorState => {
    switch (action.type) {
      case 'quantity/set':
        return setQuantity(index, state, action.productId, action.variantId, action.quantity);

      case 'variant/select': {
        const product = index.productsById.get(action.productId);
        if (!product || !findVariant(product, action.variantId)) return state;
        if (state.activeVariants[product.id] === action.variantId) return state;
        return {
          ...state,
          activeVariants: { ...state.activeVariants, [product.id]: action.variantId },
        };
      }

      case 'product/selectSingle':
        return selectSingle(index, state, action.productId);

      case 'step/toggle':
        return {
          ...state,
          openStepId: state.openStepId === action.stepId ? null : action.stepId,
        };

      case 'step/open':
        return state.openStepId === action.stepId ? state : { ...state, openStepId: action.stepId };

      default: {
        const exhaustive: never = action;
        return exhaustive;
      }
    }
  };
