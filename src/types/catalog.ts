/**
 * Domain types for the catalog JSON (see `src/data/catalog.json`).
 * All monetary values are expressed in major currency units (e.g. dollars).
 */

export type ProductId = string;
export type VariantId = string;
export type CategoryId = string;
export type StepId = string;
/** Key into the asset registry (`src/assets`), without file extension. */
export type AssetKey = string;

export interface Variant {
  id: VariantId;
  label: string;
  /** Fallback swatch colour used when no dedicated variant image exists. */
  swatch: string;
  /** Optional variant-specific image; falls back to the product image. */
  image?: AssetKey;
}

export interface QuantityRules {
  /** Minimum quantity (defaults to 0). */
  min?: number;
  /** Maximum quantity (defaults to `DEFAULT_MAX_QUANTITY`). */
  max?: number;
  /** When true the quantity cannot be changed by the shopper. */
  locked?: boolean;
}

export interface Product {
  id: ProductId;
  categoryId: CategoryId;
  title: string;
  /** Part of the title rendered with the brand accent colour (e.g. "Unlimited"). */
  titleAccent?: string;
  /** Alternate title shown in the review panel. */
  summaryTitle?: string;
  description?: string;
  learnMoreUrl?: string;
  image: AssetKey;
  /** Alternate image used in the review panel. */
  summaryImage?: AssetKey;
  price: number;
  compareAtPrice?: number;
  /** Optional bundle unit price used in the review panel (defaults to `price`). */
  summaryPrice?: number;
  /** Optional bundle compare-at unit price used in the review panel (defaults to `compareAtPrice`). */
  summaryCompareAtPrice?: number;
  /** Suffix appended to prices, e.g. "/mo" for subscriptions. */
  priceSuffix?: string;
  /** Explicit badge copy. When omitted a "Save N%" badge is derived from the prices. */
  badge?: string | null;
  defaultVariantId?: VariantId;
  variants?: Variant[];
  quantity?: QuantityRules;
}

export interface Category {
  id: CategoryId;
  label: string;
  mobileLabel?: string;
}

export type SelectionMode = 'multiple' | 'single';

export interface Step {
  id: StepId;
  title: string;
  icon: AssetKey;
  categoryId: CategoryId;
  /** `single` steps behave like a radio group (e.g. a subscription plan). */
  selectionMode: SelectionMode;
}

export interface ShippingConfig {
  label: string;
  icon: AssetKey;
  price: number;
  /** Order subtotal at or above which shipping is free. */
  freeShippingThreshold: number;
}

export interface FinancingConfig {
  termMonths: number;
  /** Optional monthly payment factor applied to the order total (overrides `1 / termMonths`). */
  monthlyRate?: number;
}

export interface GuaranteeConfig {
  image: AssetKey;
  title: string;
  body: string;
}

export interface SeedLine {
  productId: ProductId;
  variantId?: VariantId;
  quantity: number;
}

export interface SeedState {
  openStepId: StepId | null;
  activeVariants: Record<ProductId, VariantId>;
  lines: SeedLine[];
}

export interface Catalog {
  version: number;
  locale: string;
  currency: string;
  steps: Step[];
  categories: Category[];
  summaryOrder: CategoryId[];
  products: Product[];
  shipping: ShippingConfig;
  financing: FinancingConfig;
  guarantee: GuaranteeConfig;
  seed: SeedState;
}
