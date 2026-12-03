import { useCallback, useEffect, useState } from 'react';
import { createCatalogIndex, type CatalogIndex } from '@/lib/catalog';
import { fetchCatalog } from '@/services/catalogService';

export type CatalogResource =
  | { status: 'loading' }
  | { status: 'error'; error: Error; retry: () => void }
  | { status: 'ready'; index: CatalogIndex };

/** Loads the catalog and exposes it as a discriminated-union resource. */
export function useCatalog(): CatalogResource {
  const [attempt, setAttempt] = useState(0);
  const [resource, setResource] = useState<CatalogResource>({ status: 'loading' });

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setResource({ status: 'loading' });

    fetchCatalog(controller.signal)
      .then((catalog) => setResource({ status: 'ready', index: createCatalogIndex(catalog) }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResource({
          status: 'error',
          error: error instanceof Error ? error : new Error(String(error)),
          retry,
        });
      });

    return () => controller.abort();
  }, [attempt, retry]);

  return resource;
}
