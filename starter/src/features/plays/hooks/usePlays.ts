// ===== SEMANA 05 · INICIO =====
import { onlineManager, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  InvalidPlayResponse,
  createPlay,
  deletePlay,
  fetchPlayById,
  fetchPlays,
  updatePlay,
} from '../api/playsApi';
// ===== SEMANA 05 · FIN =====
// ===== SEMANA 07 · INICIO =====
import { readPlaysCache, removeCachedPlay, writePlaysCache } from '../../../storage/playsCache';
import type { CreatePlayPayload, Item, PlaysWithSource, UpdatePlayPayload } from '../../../types';
// ===== SEMANA 07 · FIN =====
// ===== SEMANA 05 · INICIO =====
import { isNotFoundError } from '../../../services/http';
// ===== SEMANA 05 · FIN =====
// ===== SEMANA 12 · INICIO =====
import { useSeatBookingStore } from '../../../stores/seatBookingStore';
import { usePosterStore } from '../../../stores/posterStore';
import { cancelDeletedPlayReminders } from '../../../services/showReminders';
import { reconcileSavedCatalog, removeDeletedFavorite } from '../../../stores/savedStore';
import { logger } from '../../../utils/logger';
// ===== SEMANA 12 · FIN =====

// ===== SEMANA 05 · INICIO =====
export const PLAYS_QUERY_KEY = ['plays'] as const;

export function usePlays() {
  return useQuery<PlaysWithSource>({
    queryKey: PLAYS_QUERY_KEY,
    // La lectura local debe ejecutarse incluso si el navegador ya está sin red.
    networkMode: 'always',
    refetchOnReconnect: 'always',
    retry: (failureCount) => onlineManager.isOnline() && failureCount < 2,
    refetchOnMount: 'always',
    queryFn: async ({ signal }): Promise<PlaysWithSource> => {
      try {
        const { plays, incomplete } = await fetchPlays(signal);
        if (signal.aborted) throw new Error('Consulta cancelada');
        if (!incomplete) reconcileSavedCatalog(new Set(plays.map((play) => play.id)));

        try {
          await writePlaysCache(plays);
        } catch (cacheError) {
          // La caché es una mejora opcional: si falla, la lista ya está en memoria.
          logger.debug('No se pudo guardar la caché de la cartelera', cacheError);
        }

        return { plays, source: 'network', incomplete };
      } catch (error) {
        if (signal.aborted) throw error;
        const cachedPlays = await readPlaysCache();

        if (cachedPlays) {
          return { plays: cachedPlays, source: 'cache' };
        }

        throw error;
      }
    },
  });
}

export function usePlayById(id: string) {
  return useQuery<Item>({
    queryKey: [...PLAYS_QUERY_KEY, id],
    queryFn: async ({ signal }): Promise<Item> => {
      try {
        return await fetchPlayById(id, signal);
      } catch (error) {
        // Un 404 significa que la obra no existe: la caché no debe resucitarla (E‑07).
        if (signal.aborted || isNotFoundError(error) || error instanceof InvalidPlayResponse) {
          throw error;
        }

        try {
          const cachedPlays = await readPlaysCache();
          const cachedPlay = cachedPlays?.find((play) => play.id === id);

          if (cachedPlay) {
            logger.debug('Detalle servido desde la caché tras fallar la red', { id });
            return cachedPlay;
          }
        } catch (cacheError) {
          logger.debug('No se pudo leer la caché para el detalle', cacheError);
        }

        throw error;
      }
    },
    enabled: id.length > 0,
    // React Query pausa las consultas cuando el navegador está sin red; sin esto
    // el `queryFn` no llega a ejecutarse y el fallback a la caché nunca ocurre.
    networkMode: 'always',
    refetchOnReconnect: 'always',
    // Un 404 no se reintenta: la obra no existe y reintentar solo llena la consola (E‑07).
    retry: (failureCount, error) =>
      onlineManager.isOnline() &&
      !isNotFoundError(error) &&
      !(error instanceof InvalidPlayResponse) &&
      failureCount < 2,
  });
}

export function useCreatePlay() {
  const queryClient = useQueryClient();

  return useMutation<Item, Error, CreatePlayPayload>({
    mutationFn: createPlay,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAYS_QUERY_KEY });
    },
  });
}

export function useUpdatePlay() {
  const queryClient = useQueryClient();

  return useMutation<Item, Error, UpdatePlayPayload>({
    mutationFn: updatePlay,
    onSuccess: (updated, variables) => {
      const previous = queryClient.getQueryData<Item>([...PLAYS_QUERY_KEY, variables.id]);
      if (
        !previous ||
        previous.hall !== updated.hall ||
        previous.date !== updated.date ||
        previous.time !== updated.time ||
        previous.availableSeats !== updated.availableSeats
      ) {
        useSeatBookingStore.getState().clearPlayBookings(variables.id);
      }
      queryClient.invalidateQueries({ queryKey: PLAYS_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...PLAYS_QUERY_KEY, variables.id],
      });
    },
  });
}

// ===== SEMANA 05 · FIN =====

// ===== SEMANA 12 · INICIO =====
export function useDeletePlay() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await deletePlay(id);
      const detailKey = [...PLAYS_QUERY_KEY, id];
      await Promise.all([
        queryClient.cancelQueries({ queryKey: PLAYS_QUERY_KEY, exact: true }),
        queryClient.cancelQueries({ queryKey: detailKey, exact: true }),
      ]);
      queryClient.setQueryData<PlaysWithSource>(
        PLAYS_QUERY_KEY,
        (current) =>
          current && { ...current, plays: current.plays.filter((play) => play.id !== id) },
      );
      queryClient.removeQueries({ queryKey: detailKey, exact: true });
      usePosterStore.getState().removePoster(id);
      useSeatBookingStore.getState().clearPlayBookings(id);
      removeDeletedFavorite(id);

      const [cacheClean, reminderCancelled] = await Promise.all([
        removeCachedPlay(id).then(
          () => true,
          () => false,
        ),
        cancelDeletedPlayReminders(id),
      ]);
      void queryClient.invalidateQueries({ queryKey: PLAYS_QUERY_KEY, exact: true });
      return { cacheClean, reminderCancelled };
    },
  });
}
// ===== SEMANA 12 · FIN =====
