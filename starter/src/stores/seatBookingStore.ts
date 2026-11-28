// ===== SEMANA 10 · INICIO =====
import { create } from 'zustand';

interface SeatBookingStore {
  confirmedByPlay: Record<string, string[]>;
  confirmSeats: (playId: string, seatIds: string[]) => void;
  clearBookings: () => void;
  clearPlayBookings: (playId: string) => void;
}

const EMPTY_CONFIRMED: string[] = [];

/**
 * Almacén en memoria para las plazas confirmadas durante la simulación local
 * de reserva. Evita volver a seleccionar una butaca ya confirmada al reabrir
 * el mapa en la misma sesión.
 */
export const useSeatBookingStore = create<SeatBookingStore>()((set) => ({
  confirmedByPlay: {},

  confirmSeats: (playId, seatIds) => {
    if (seatIds.length === 0) {
      return;
    }

    set((state) => {
      const existing = state.confirmedByPlay[playId] ?? EMPTY_CONFIRMED;
      const merged = Array.from(new Set([...existing, ...seatIds]));
      return {
        confirmedByPlay: {
          ...state.confirmedByPlay,
          [playId]: merged,
        },
      };
    });
  },

  clearBookings: () => set({ confirmedByPlay: {} }),

  clearPlayBookings: (playId) => {
    set((state) => {
      if (!(playId in state.confirmedByPlay)) {
        return state;
      }

      const next = { ...state.confirmedByPlay };
      delete next[playId];
      return { confirmedByPlay: next };
    });
  },
}));

export function selectConfirmedSeats(playId: string): (state: SeatBookingStore) => string[] {
  return (state) => state.confirmedByPlay[playId] ?? EMPTY_CONFIRMED;
}
// ===== SEMANA 10 · FIN =====
