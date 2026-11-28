// ===== SEMANA 06 · INICIO =====
import type { TheatreHall } from '../types';

const HALL_LAYOUT: Record<TheatreHall, { rows: number; seatsPerRow: number }> = {
  'Sala Principal': { rows: 10, seatsPerRow: 32 },
  'Sala de Cámara': { rows: 8, seatsPerRow: 15 },
  'Teatro Experimental': { rows: 8, seatsPerRow: 10 },
};

export function getHallCapacity(hall: TheatreHall): number {
  const layout = HALL_LAYOUT[hall];
  return layout.rows * layout.seatsPerRow;
}

// ===== SEMANA 06 · FIN =====
