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

const cachedPlaySchema = playSchema.extend({ id: z.string().min(1) });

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

    if (!Array.isArray(parsedCache)) {
      await AsyncStorage.removeItem(CACHE_KEY);
      return null;
    }

    const validPlays: Item[] = [];
    let hasInvalid = false;

    for (const entry of parsedCache) {
      const result = cachedPlaySchema.safeParse(entry);
      if (result.success) {
        validPlays.push(result.data);
      } else {
        hasInvalid = true;
      }
    }

    if (hasInvalid && validPlays.length === 0) {
      await AsyncStorage.removeItem(CACHE_KEY);
      return null;
    }

    if (hasInvalid) {
      await writePlaysCache(validPlays);
    }

    return validPlays;
  } catch {
    return null;
  }
}

export function removeCachedPlay(id: string): Promise<void> {
  return updateCache(async () => {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (raw === null) return;
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        await AsyncStorage.removeItem(CACHE_KEY);
        return;
      }
      const validPlays: Item[] = [];
      for (const entry of parsed) {
        const result = cachedPlaySchema.safeParse(entry);
        if (result.success && result.data.id !== id) {
          validPlays.push(result.data);
        }
      }
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(validPlays));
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
