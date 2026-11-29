// ===== SEMANA 05 · INICIO =====
import { env } from '../../../config/env';
import type { CreatePlayPayload, Item, UpdatePlayPayload } from '../../../types';
import { storedPlaySchema } from '../schemas/playSchema';
import { createHttpClient } from '../../../services/http';

/**
 * Cliente de la cartelera. json-server no pide token, así que se crea sin
 * `auth`: solo hereda de `http.ts` la URL base, el timeout y el `ApiError`.
 */
const playsClient = createHttpClient({ baseURL: env.apiUrl, label: 'plays' });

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
  const { data } = await playsClient.get<unknown>('/plays', { signal });
  if (!Array.isArray(data)) throw new InvalidPlayResponse();

  const plays: Item[] = [];
  for (const entry of data) {
    const result = storedPlaySchema.safeParse(entry);
    if (result.success) plays.push(result.data);
  }
  if (data.length > 0 && plays.length === 0) throw new InvalidPlayResponse();
  return { plays, incomplete: plays.length !== data.length };
}

function playPath(id: string): string {
  return `/plays/${encodeURIComponent(id)}`;
}

export async function fetchPlayById(id: string, signal?: AbortSignal): Promise<Item> {
  const { data } = await playsClient.get<unknown>(playPath(id), { signal });
  return parsePlay(data);
}

export async function createPlay(payload: CreatePlayPayload): Promise<Item> {
  const { data } = await playsClient.post<unknown>('/plays', payload);
  return parsePlay(data);
}

export async function updatePlay({ id, ...payload }: UpdatePlayPayload): Promise<Item> {
  const { data } = await playsClient.put<unknown>(playPath(id), payload);
  return parsePlay(data);
}

// ===== SEMANA 05 · FIN =====

// ===== SEMANA 12 · INICIO =====
export async function deletePlay(id: string): Promise<void> {
  await playsClient.delete(playPath(id));
}
// ===== SEMANA 12 · FIN =====
