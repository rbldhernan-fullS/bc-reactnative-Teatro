// ===== SEMANA 05 · INICIO =====
import type { CreatePlayPayload, Item, UpdatePlayPayload } from '../types';
import { apiClient } from './api';

export const DEFAULT_PLAY_IMAGE =
  'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800&auto=format&fit=crop&q=80';

interface PlayDto extends Omit<Item, 'id'> {
  id: number | string;
}

function posterUrl(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || (__DEV__ && url.protocol === 'http:')) return url.href;
  } catch {
    // Una URL dañada conserva la ficha con el afiche predeterminado.
  }
  return DEFAULT_PLAY_IMAGE;
}

function normalizePlay(dto: PlayDto): Item {
  return {
    ...dto,
    id: String(dto.id),
    imageUri: posterUrl(dto.imageUri),
    price: Number(dto.price),
    availableSeats: Number(dto.availableSeats),
    rating: Number(dto.rating),
  };
}

export async function fetchPlays(): Promise<Item[]> {
  const { data } = await apiClient.get<PlayDto[]>('/plays');
  return data.map(normalizePlay);
}

export async function fetchPlayById(id: string): Promise<Item> {
  const { data } = await apiClient.get<PlayDto>(`/plays/${encodeURIComponent(id)}`);
  return normalizePlay(data);
}

export async function createPlay(payload: CreatePlayPayload): Promise<Item> {
  const { data } = await apiClient.post<PlayDto>('/plays', payload);
  return normalizePlay(data);
}

export async function updatePlay({ id, ...payload }: UpdatePlayPayload): Promise<Item> {
  const { data } = await apiClient.put<PlayDto>(`/plays/${encodeURIComponent(id)}`, payload);
  return normalizePlay(data);
}
// ===== SEMANA 05 · FIN =====
