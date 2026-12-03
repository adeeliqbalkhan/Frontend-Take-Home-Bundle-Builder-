import bundledCatalog from '@/data/catalog.json';
import { assertValidCatalog } from '@/lib/catalog';
import type { Catalog } from '@/types/catalog';

/**
 * Catalog data source.
 *
 * By default the catalog is the JSON file bundled with the app (`src/data/catalog.json`).
 * Set `VITE_CATALOG_URL` to fetch it from an API instead — the rest of the app only
 * depends on this async contract, so swapping the source needs no component changes.
 */
export async function fetchCatalog(signal?: AbortSignal): Promise<Catalog> {
  const remoteUrl = import.meta.env.VITE_CATALOG_URL as string | undefined;

  let catalog: Catalog;
  if (remoteUrl) {
    const response = await fetch(remoteUrl, { signal, headers: { Accept: 'application/json' } });
    if (!response.ok) {
      throw new Error(`Failed to load catalog (${response.status} ${response.statusText}).`);
    }
    catalog = (await response.json()) as Catalog;
  } else {
    catalog = bundledCatalog as Catalog;
  }

  assertValidCatalog(catalog);
  return catalog;
}
