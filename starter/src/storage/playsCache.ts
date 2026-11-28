// ===== SEMANA 07 · INICIO =====
import AsyncStorage from '@react-native-async-storage/async-storage';
// ===== SEMANA 07 · FIN =====
// ===== SEMANA 07 · INICIO =====
import { storedPlaySchema } from '../features/plays/schemas/playSchema';
import type { Item } from '../types';

const CACHE_KEY = '@teatro/plays_cache_v1';

function parseCachedPlays(raw: string): Item[] | null {
  const entries: unknown = JSON.parse(raw);
  if (!Array.isArray(entries)) return null;
  const plays: Item[] = [];
  for (const entry of entries) {
    const result = storedPlaySchema.safeParse(entry);
    if (result.success) plays.push(result.data);
  }
  return entries.length > 0 && plays.length === 0 ? null : plays;
}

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
  await pendingWrite;
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? parseCachedPlays(raw) : null;
  } catch {
    return null;
  }
}

export function removeCachedPlay(id: string): Promise<void> {
  return updateCache(async () => {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return;
    try {
      const plays = parseCachedPlays(raw);
      if (plays) {
        await AsyncStorage.setItem(
          CACHE_KEY,
          JSON.stringify(plays.filter((play) => play.id !== id)),
        );
        return;
      }
    } catch {
      // Una copia ilegible o sin espacio para reescribir se invalida.
    }
    await AsyncStorage.removeItem(CACHE_KEY);
  });
}

export function clearPlaysCache(): Promise<void> {
  return updateCache(() => AsyncStorage.removeItem(CACHE_KEY));
}
// ===== SEMANA 07 · FIN =====
