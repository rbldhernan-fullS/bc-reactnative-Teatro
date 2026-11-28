// ===== SEMANA 04 · INICIO =====
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StorageValue } from 'zustand/middleware';

import { storage } from '../storage/mmkv';

export interface SavedState {
  savedIds: string[];

  save: (id: string) => void;

  remove: (id: string) => void;

  toggle: (id: string) => void;

  clear: () => void;
}

interface PersistedSavedState {
  savedIds: string[];
}

// La clave anterior, teatro-saved, se conserva aparte: sus IDs no tienen propietario.
const USER_PREFIX = 'teatro-saved:socio:';
const SIGNED_OUT = 'teatro-saved:sin-sesion';
const SAVED_STORAGE_VERSION = 1;

/**
 * Adaptador de `persist` sobre el almacenamiento del proyecto.
 *
 * `storage/mmkv.ts` (nativo) y `storage/mmkv.web.ts` (localStorage) exponen la
 * misma interfaz `getString`/`set`/`remove`, así que la lógica es idéntica en
 * ambas plataformas. `JSON.parse` va protegido: un valor corrupto se descarta
 * y el store arranca vacío en lugar de romper el arranque.
 */
const savedStorage = {
  getItem: (name: string): StorageValue<PersistedSavedState> | null => {
    const raw = name === SIGNED_OUT ? undefined : storage.getString(name);

    if (!raw) {
      return null;
    }

    try {
      const parsed: unknown = JSON.parse(raw);

      if (typeof parsed !== 'object' || parsed === null) {
        return null;
      }

      const candidate = parsed as StorageValue<PersistedSavedState>;
      const ids = candidate.state?.savedIds;

      if (!Array.isArray(ids)) {
        return null;
      }

      return {
        state: { savedIds: sanitizeIds(ids) },
        version: typeof candidate.version === 'number' ? candidate.version : undefined,
      };
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: StorageValue<PersistedSavedState>) => {
    if (name !== SIGNED_OUT) storage.set(name, JSON.stringify(value));
  },
  removeItem: (name: string) => {
    storage.remove(name);
  },
};

function sanitizeIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) {
    return [];
  }

  return [...new Set(ids.filter((id): id is string => typeof id === 'string'))];
}

export const useSavedStore = create<SavedState>()(
  persist(
    (set, get) => ({
      // Sin seed: la lista de guardados es del usuario y arranca vacía.
      savedIds: [],

      save: (id) => {
        if (get().savedIds.includes(id)) {
          return;
        }

        set((state) => ({ savedIds: [...state.savedIds, id] }));
      },

      remove: (id) =>
        set((state) => ({
          savedIds: state.savedIds.filter((savedId) => savedId !== id),
        })),

      toggle: (id) => {
        const { savedIds, save, remove } = get();

        if (savedIds.includes(id)) {
          remove(id);
          return;
        }

        save(id);
      },

      clear: () => set({ savedIds: [] }),
    }),
    {
      name: SIGNED_OUT,
      skipHydration: true,
      merge: (persisted, current) => ({
        ...current,
        savedIds: sanitizeIds((persisted as Partial<PersistedSavedState> | undefined)?.savedIds),
      }),
      version: SAVED_STORAGE_VERSION,
      storage: savedStorage,
      // Solo se persisten los ids; las obras se resuelven desde la API.
      partialize: (state): PersistedSavedState => ({ savedIds: state.savedIds }),
      migrate: (persistedState, version): PersistedSavedState => {
        if (version < SAVED_STORAGE_VERSION) {
          const legacy = persistedState as { savedIds?: unknown } | undefined;
          return { savedIds: sanitizeIds(legacy?.savedIds) };
        }

        return persistedState as PersistedSavedState;
      },
    },
  ),
);

// MMKV y el adaptador web son síncronos: la cuenta cambia antes del siguiente render.
export function selectSavedAccount(userId: number | null): void {
  useSavedStore.persist.setOptions({ name: userId === null ? SIGNED_OUT : USER_PREFIX + userId });
  void useSavedStore.persist.rehydrate();
}

export function reconcileSavedCatalog(ids: Set<string>): void {
  const { savedIds } = useSavedStore.getState();
  const remaining = savedIds.filter((id) => ids.has(id));
  if (remaining.length !== savedIds.length) useSavedStore.setState({ savedIds: remaining });
}

export function removeDeletedFavorite(id: string): void {
  const activeKey = useSavedStore.persist.getOptions().name;
  const active = useSavedStore.getState();
  if (active.savedIds.includes(id)) active.remove(id);

  // Una cuenta que vuelva sin conexión también debe encontrar su lista actualizada.
  for (const key of storage.getAllKeys()) {
    if (key === activeKey || !key.startsWith(USER_PREFIX)) continue;
    const record = savedStorage.getItem(key);
    if (record?.state.savedIds.includes(id)) {
      savedStorage.setItem(key, {
        ...record,
        state: { savedIds: record.state.savedIds.filter((savedId) => savedId !== id) },
      });
    }
  }
}

export const selectSavedCount = (state: SavedState): number => state.savedIds.length;

export const selectIsSaved =
  (id: string) =>
  (state: SavedState): boolean =>
    state.savedIds.includes(id);
// ===== SEMANA 04 · FIN =====
