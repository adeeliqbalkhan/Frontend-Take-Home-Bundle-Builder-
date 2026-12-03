import type { CatalogIndex } from '@/lib/catalog';
import { normalizeState } from './reducer';
import type { ConfiguratorState } from './types';

export const STORAGE_KEY = 'bundle-builder:saved-system';
/** Bump when the persisted shape changes incompatibly. */
export const STORAGE_SCHEMA_VERSION = 1;

interface PersistedSystem {
  schemaVersion: number;
  savedAt: string;
  state: ConfiguratorState;
}

const getStorage = (): Storage | null => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    // Accessing localStorage can throw (e.g. Safari private mode, disabled cookies).
    return null;
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export interface SaveResult {
  ok: boolean;
  savedAt?: Date;
}

export const saveSystem = (state: ConfiguratorState, now: Date = new Date()): SaveResult => {
  const storage = getStorage();
  if (!storage) return { ok: false };
  const payload: PersistedSystem = {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    savedAt: now.toISOString(),
    state,
  };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, savedAt: now };
  } catch {
    // Quota exceeded or storage disabled.
    return { ok: false };
  }
};

export interface LoadedSystem {
  state: ConfiguratorState;
  savedAt: Date | null;
}

/**
 * Restores a previously saved system. The payload is untrusted (it may be stale
 * against a newer catalog or hand-edited), so it is validated and normalised.
 */
export const loadSystem = (index: CatalogIndex): LoadedSystem | null => {
  const storage = getStorage();
  const raw = storage?.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.schemaVersion !== STORAGE_SCHEMA_VERSION) return null;
    if (!isRecord(parsed.state)) return null;

    const { quantities, activeVariants, openStepId } = parsed.state;
    const savedAt = typeof parsed.savedAt === 'string' ? new Date(parsed.savedAt) : null;

    return {
      state: normalizeState(index, {
        quantities: isRecord(quantities) ? (quantities as ConfiguratorState['quantities']) : {},
        activeVariants: isRecord(activeVariants)
          ? (activeVariants as ConfiguratorState['activeVariants'])
          : {},
        openStepId: typeof openStepId === 'string' ? openStepId : null,
      }),
      savedAt: savedAt && !Number.isNaN(savedAt.getTime()) ? savedAt : null,
    };
  } catch {
    return null;
  }
};
