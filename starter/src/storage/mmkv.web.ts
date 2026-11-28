// ===== SEMANA 07 · INICIO =====
import { logger } from '../utils/logger';

interface WebMMKV {
  getString: (key: string) => string | undefined;
  getBoolean: (key: string) => boolean | undefined;
  getNumber: (key: string) => number | undefined;
  set: (key: string, value: string | number | boolean) => void;
  remove: (key: string) => void;
  getAllKeys: () => string[];
  clearAll: () => void;
}

const PREFIX = 'teatro-mmkv:';

function getLocalStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function createWebMMKV(id: string): WebMMKV {
  const prefix = `${PREFIX}${id}:`;
  const store = getLocalStorage();

  const read = (key: string): string | null => {
    try {
      return store?.getItem(prefix + key) ?? null;
    } catch {
      return null;
    }
  };

  const write = (key: string, value: string): void => {
    try {
      store?.setItem(prefix + key, value);
    } catch (error) {
      // localStorage lleno o bloqueado: la preferencia se queda solo en memoria.
      logger.debug('No se pudo guardar la preferencia', key, error);
    }
  };

  const getAllKeys = (): string[] => {
    try {
      if (!store) return [];
      return Array.from({ length: store.length }, (_, index) => store.key(index))
        .filter((key): key is string => key !== null && key.startsWith(prefix))
        .map((key) => key.slice(prefix.length));
    } catch {
      return [];
    }
  };

  return {
    getString: (key) => read(key) ?? undefined,
    getBoolean: (key) => {
      const raw = read(key);
      return raw === null ? undefined : raw === 'true';
    },
    getNumber: (key) => {
      const raw = read(key);
      if (raw === null) {
        return undefined;
      }

      const value = Number(raw);
      return Number.isNaN(value) ? undefined : value;
    },
    set: (key, value) => write(key, String(value)),
    remove: (key) => {
      try {
        store?.removeItem(prefix + key);
      } catch (error) {
        logger.debug('No se pudo borrar la preferencia', key, error);
      }
    },
    getAllKeys,
    clearAll: () => {
      try {
        for (const key of getAllKeys()) store?.removeItem(prefix + key);
      } catch (error) {
        logger.debug('No se pudo vaciar el almacenamiento de preferencias', error);
      }
    },
  };
}

export const storage = createWebMMKV('teatro-preferences');
// ===== SEMANA 07 · FIN =====
