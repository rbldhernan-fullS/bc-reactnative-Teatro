import { useSeatBookingStore } from '../stores/seatBookingStore';
import { reconcileSavedCatalog } from '../stores/savedStore';
import axios from 'axios';
import { logger } from '../utils/logger';
// ===== SEMANA 05 · INICIO =====
import { onlineManager, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  InvalidPlayResponse,
  createPlay,
  fetchPlayById,
  fetchPlays,
  updatePlay,
} from '../services/theatreApi';
// ===== SEMANA 05 · FIN =====
// ===== SEMANA 07 · INICIO =====
import { readPlaysCache, writePlaysCache } from '../storage/playsCache';
import type { CreatePlayPayload, Item, PlaysWithSource, UpdatePlayPayload } from '../types';
// ===== SEMANA 07 · FIN =====

// ===== SEMANA 05 · INICIO =====
export const PLAYS_QUERY_KEY = ['plays'] as const;

export function usePlays() {
  return useQuery<PlaysWithSource>({
    queryKey: PLAYS_QUERY_KEY,
    networkMode: 'always',
    refetchOnReconnect: 'always',
    refetchOnMount: 'always',
    retry: (count, error) =>
      onlineManager.isOnline() && !(error instanceof InvalidPlayResponse) && count < 2,
    queryFn: async ({ signal }): Promise<PlaysWithSource> => {
      try {
        const { plays, incomplete } = await fetchPlays(signal);
        if (signal.aborted) throw new Error('Consulta cancelada');
        if (!incomplete) reconcileSavedCatalog(new Set(plays.map((play) => play.id)));

        try {
          await writePlaysCache(plays);
        } catch {
          logger.warn('No se pudo actualizar la caché de cartelera.');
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
    networkMode: 'always',
    refetchOnReconnect: 'always',
    retry: (count, error) =>
      onlineManager.isOnline() && !(error instanceof InvalidPlayResponse) && count < 2,
    queryFn: async ({ signal }) => {
      try {
        return await fetchPlayById(id, signal);
      } catch (error) {
        if (
          signal.aborted ||
          error instanceof InvalidPlayResponse ||
          (axios.isAxiosError(error) && error.response?.status === 404)
        )
          throw error;
        const cached = (await readPlaysCache())?.find((play) => play.id === id);
        if (cached) return cached;
        throw error;
      }
    },
    enabled: id.length > 0,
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
