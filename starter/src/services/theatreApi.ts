// ===== SEMANA 05 · INICIO =====
import type { CreatePlayPayload, Item, UpdatePlayPayload } from '../types';
import { storedPlaySchema } from '../schemas/playSchema';
import { apiClient } from './api';

export class InvalidPlayResponse extends Error {
  constructor() {
    super('La cartelera contiene datos incompatibles. Reintenta cuando se corrija la ficha.');
  }
}

function parsePlay(value: unknown): Item {
  const result = storedPlaySchema.safeParse(value);
  if (!result.success) throw new InvalidPlayResponse();
  return result.data;
}

export async function fetchPlays(signal?: AbortSignal): Promise<{
  plays: Item[];
  incomplete: boolean;
}> {
  const { data } = await apiClient.get<unknown>('/plays', { signal });
  if (!Array.isArray(data)) throw new InvalidPlayResponse();

  const plays: Item[] = [];
  for (const entry of data) {
    const result = storedPlaySchema.safeParse(entry);
    if (result.success) plays.push(result.data);
  }
  if (data.length > 0 && plays.length === 0) throw new InvalidPlayResponse();
  return { plays, incomplete: plays.length !== data.length };
}

export async function fetchPlayById(id: string, signal?: AbortSignal): Promise<Item> {
  const { data } = await apiClient.get<unknown>(`/plays/${encodeURIComponent(id)}`, { signal });
  return parsePlay(data);
}

export async function createPlay(payload: CreatePlayPayload): Promise<Item> {
  const { data } = await apiClient.post<unknown>('/plays', payload);
  return parsePlay(data);
}

export async function updatePlay({ id, ...payload }: UpdatePlayPayload): Promise<Item> {
  const { data } = await apiClient.put<unknown>(`/plays/${encodeURIComponent(id)}`, payload);
  return parsePlay(data);
}

// ===== SEMANA 05 · FIN =====
