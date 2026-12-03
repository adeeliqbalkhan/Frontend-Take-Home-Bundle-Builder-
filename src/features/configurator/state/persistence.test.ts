import { describe, expect, it } from 'vitest';
import catalogJson from '@/data/catalog.json';
import { createCatalogIndex, toLineKey } from '@/lib/catalog';
import type { Catalog } from '@/types/catalog';
import { loadSystem, saveSystem, STORAGE_KEY } from './persistence';
import { createSeedState } from './reducer';

const index = createCatalogIndex(catalogJson as Catalog);

describe('persistence', () => {
  it('round-trips a saved system', () => {
    const state = {
      ...createSeedState(index),
      activeVariants: { ...createSeedState(index).activeVariants, 'wyze-cam-v4': 'black' },
      openStepId: 'sensors',
    };
    expect(saveSystem(state).ok).toBe(true);
    const loaded = loadSystem(index);
    expect(loaded?.state).toEqual(state);
    expect(loaded?.savedAt).toBeInstanceOf(Date);
  });

  it('returns null when nothing is saved or the payload is corrupt', () => {
    expect(loadSystem(index)).toBeNull();
    window.localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadSystem(index)).toBeNull();
  });

  it('drops products that no longer exist in the catalog', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        savedAt: new Date().toISOString(),
        state: {
          quantities: { 'discontinued::_': 4, [toLineKey('wyze-cam-v4', 'grey')]: 2 },
          activeVariants: {},
          openStepId: 'cameras',
        },
      }),
    );
    const loaded = loadSystem(index);
    expect(loaded?.state.quantities).toEqual({
      [toLineKey('wyze-cam-v4', 'grey')]: 2,
      [toLineKey('wyze-sense-hub')]: 1,
    });
  });
});
