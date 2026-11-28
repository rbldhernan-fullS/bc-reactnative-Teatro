// ===== SEMANA 06 · INICIO =====
import { z } from 'zod';
import { THEATRE_GENRES, THEATRE_HALLS } from '../../../types';
import { getHallCapacity } from '../../../utils/theatre';
import type { CreatePlayPayload, Item, UpdatePlayPayload } from '../../../types';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DURATION_PATTERN = /^\d{2,3} min$/;

export const DEFAULT_PLAY_IMAGE =
  'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800&auto=format&fit=crop&q=80';

function isValidCalendarDate(value: string): boolean {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

export const playSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'El título debe tener al menos 2 caracteres.')
    .max(80, 'El título no puede superar 80 caracteres.'),

  subtitle: z
    .string()
    .trim()
    .min(3, 'Indica el director o la compañía teatral.')
    .max(120, 'El director o compañía no puede superar 120 caracteres.'),

  genre: z.enum(THEATRE_GENRES, {
    error: 'Selecciona un género teatral válido.',
  }),

  hall: z.enum(THEATRE_HALLS, {
    error: 'Selecciona una sala válida.',
  }),

  date: z
    .string()
    .regex(DATE_PATTERN, 'Usa el formato AAAA-MM-DD.')
    .refine(isValidCalendarDate, 'La fecha no existe en el calendario.'),

  time: z.string().regex(TIME_PATTERN, 'Usa el formato HH:MM (24 horas).'),

  price: z
    .string()
    .trim()
    .min(1, 'El precio es obligatorio.')
    .transform((val) => Number(val.trim()))
    .pipe(
      z
        .number()
        .int('El precio debe ser un entero.')
        .positive('El precio debe ser mayor que cero.')
        .finite('El precio debe ser un número válido.')
        .max(1_000_000, 'El precio no puede superar 1.000.000 COP.'),
    ),

  duration: z.string().trim().regex(DURATION_PATTERN, 'Usa el formato "120 min".'),

  availableSeats: z
    .string()
    .trim()
    .min(1, 'El aforo es obligatorio.')
    .transform((val) => Number(val.trim()))
    .pipe(
      z
        .number()
        .int('El aforo debe ser un entero.')
        .finite('El aforo debe ser un número válido.')
        .min(0, 'El aforo no puede ser negativo.')
        .max(500, 'El aforo no puede superar 500 butacas.'),
    ),

  rating: z
    .string()
    .trim()
    .min(1, 'La calificación es obligatoria.')
    .transform((val) => Number(val.trim()))
    .pipe(
      z
        .number()
        .finite('La calificación debe ser un número válido.')
        .min(0, 'La calificación mínima es 0.')
        .max(5, 'La calificación máxima es 5.'),
    ),

  imageUri: z.string().trim().url('Ingresa una URL válida para el afiche.'),

  synopsis: z
    .string()
    .trim()
    .min(20, 'La sinopsis debe tener al menos 20 caracteres.')
    .max(600, 'La sinopsis no puede superar 600 caracteres.'),
});

/**
 * Revalida que el aforo no supere la capacidad real de la sala seleccionada.
 * Se ejecuta a nivel de esquema para que react-hook-form lo reporte como error
 * del campo `availableSeats` cuando cambian sala o aforo.
 */
playSchema.superRefine((data, ctx) => {
  const capacity = getHallCapacity(data.hall);
  if (data.availableSeats > capacity) {
    ctx.addIssue({
      code: z.ZodIssueCode.too_big,
      type: 'number',
      maximum: capacity,
      inclusive: true,
      origin: 'number',
      path: ['availableSeats'],
      message: `La sala "${data.hall}" tiene capacidad para ${capacity} butacas como máximo.`,
    });
  }
});

export type PlayFormInput = z.input<typeof playSchema>;

export type PlayFormValues = z.infer<typeof playSchema>;

export const EMPTY_PLAY_FORM: PlayFormValues = {
  name: '',
  subtitle: '',
  genre: 'Drama',
  hall: 'Sala Principal',
  date: '2027-03-06',
  time: '20:00',
  price: 0,
  duration: '120 min',
  availableSeats: 0,
  rating: 0,
  imageUri: DEFAULT_PLAY_IMAGE,
  synopsis: '',
};

export function toPlayFormInput(play: Item): PlayFormInput {
  return {
    name: play.name,
    subtitle: play.subtitle,
    genre: play.genre,
    hall: play.hall,
    date: play.date,
    time: play.time,
    price: String(play.price),
    duration: play.duration,
    availableSeats: String(play.availableSeats),
    rating: String(play.rating),
    imageUri: play.imageUri,
    synopsis: play.synopsis,
  };
}

export function toCreatePlayPayload(values: PlayFormValues): CreatePlayPayload {
  return values;
}

export function toUpdatePlayPayload(id: string, values: PlayFormValues): UpdatePlayPayload {
  return { id, ...values };
}
// ===== SEMANA 06 · FIN =====
