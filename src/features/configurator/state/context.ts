import { createContext } from 'react';
import type { CatalogIndex } from '@/lib/catalog';
import type { ProductId, StepId, VariantId } from '@/types/catalog';
import type { SaveResult } from './persistence';
import type { Summary } from './selectors';
import type { ConfiguratorState } from './types';

export interface ConfiguratorActions {
  setQuantity: (productId: ProductId, variantId: VariantId | undefined, quantity: number) => void;
  selectVariant: (productId: ProductId, variantId: VariantId) => void;
  selectSingle: (productId: ProductId) => void;
  toggleStep: (stepId: StepId) => void;
  openStep: (stepId: StepId | null) => void;
  saveForLater: () => SaveResult;
}

export interface ConfiguratorContextValue {
  index: CatalogIndex;
  state: ConfiguratorState;
  summary: Summary;
  actions: ConfiguratorActions;
}

export const ConfiguratorContext = createContext<ConfiguratorContextValue | null>(null);
