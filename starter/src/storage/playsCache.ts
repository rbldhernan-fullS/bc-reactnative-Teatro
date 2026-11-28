// ===== SEMANA 07 · INICIO =====
import AsyncStorage from '@react-native-async-storage/async-storage';
// ===== SEMANA 07 · FIN =====
// ===== SEMANA 06 · INICIO =====
import { z } from 'zod';
// ===== SEMANA 06 · FIN =====

// ===== SEMANA 07 · INICIO =====
import { playSchema } from '../features/plays/schemas/playSchema';
import type { Item } from '../types';

const CACHE_KEY = '@teatro/plays_cache_v1';

const playsCacheSchema = z.array(playSchema.extend({ id: z.string().min(1) }));

// Una escritura iniciada por una consulta anterior debe terminar antes de retirar una obra.
let pendingWrite = Promise.resolve();

function updateCache(operation: () => Promise<void>): Promise<void> {
  const result = pendingWrite.then(operation);
  pendingWrite = result.catch(() => undefined);
  return result;
}

export function writePlaysCache(plays: Item[]): Promise<void> {
  return updateCache(() => AsyncStorage.setItem(CACHE_KEY, JSON.stringify(plays)));
}

export async function readPlaysCache(): Promise<Item[] | null> {
  try {
    const rawCache = await AsyncStorage.getItem(CACHE_KEY);

    if (!rawCache) {
      return null;
    }

    const parsedCache: unknown = JSON.parse(rawCache);
    const result = playsCacheSchema.safeParse(parsedCache);

    if (!result.success) {
      await AsyncStorage.removeItem(CACHE_KEY);
      return null;
    }

    return result.data;
  } catch {
    return null;
  }
}

export function removeCachedPlay(id: string): Promise<void> {
  return updateCache(async () => {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (raw === null) return;
    try {
      const plays = playsCacheSchema.parse(JSON.parse(raw));
      if (!plays.some((play) => play.id === id)) return;
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(plays.filter((play) => play.id !== id)));
    } catch {
      // Si la cuota impide reescribir, invalidamos la copia que aún contiene la obra.
      await AsyncStorage.removeItem(CACHE_KEY);
    }
  });
}

export function clearPlaysCache(): Promise<void> {
  return updateCache(() => AsyncStorage.removeItem(CACHE_KEY));
}
// ===== SEMANA 07 · FIN =====
