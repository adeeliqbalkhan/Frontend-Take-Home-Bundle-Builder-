import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import type { CatalogIndex } from '@/lib/catalog';
import { ConfiguratorContext, type ConfiguratorActions, type ConfiguratorContextValue } from './context';
import { createConfiguratorReducer, createSeedState } from './reducer';
import { loadSystem, saveSystem } from './persistence';
import { selectSummary } from './selectors';

interface ConfiguratorProviderProps {
  index: CatalogIndex;
  children: ReactNode;
}

export function ConfiguratorProvider({ index, children }: ConfiguratorProviderProps) {
  const reducer = useMemo(() => createConfiguratorReducer(index), [index]);

  // Restore once, lazily, so the saved system is the very first render (no flash of seed data).
  const [state, dispatch] = useReducer(
    reducer,
    index,
    (idx) => loadSystem(idx)?.state ?? createSeedState(idx),
  );

  const setQuantity = useCallback<ConfiguratorActions['setQuantity']>(
    (productId, variantId, quantity) =>
      dispatch({ type: 'quantity/set', productId, variantId, quantity }),
    [],
  );
  const selectVariant = useCallback<ConfiguratorActions['selectVariant']>(
    (productId, variantId) => dispatch({ type: 'variant/select', productId, variantId }),
    [],
  );
  const selectSingle = useCallback<ConfiguratorActions['selectSingle']>(
    (productId) => dispatch({ type: 'product/selectSingle', productId }),
    [],
  );
  const toggleStep = useCallback<ConfiguratorActions['toggleStep']>(
    (stepId) => dispatch({ type: 'step/toggle', stepId }),
    [],
  );
  const openStep = useCallback<ConfiguratorActions['openStep']>(
    (stepId) => dispatch({ type: 'step/open', stepId }),
    [],
  );
  const saveForLater = useCallback<ConfiguratorActions['saveForLater']>(
    () => saveSystem(state),
    [state],
  );

  const actions = useMemo<ConfiguratorActions>(
    () => ({ setQuantity, selectVariant, selectSingle, toggleStep, openStep, saveForLater }),
    [setQuantity, selectVariant, selectSingle, toggleStep, openStep, saveForLater],
  );

  const summary = useMemo(() => selectSummary(state, index), [state, index]);

  const value = useMemo<ConfiguratorContextValue>(
    () => ({ index, state, summary, actions }),
    [index, state, summary, actions],
  );

  return <ConfiguratorContext.Provider value={value}>{children}</ConfiguratorContext.Provider>;
}
