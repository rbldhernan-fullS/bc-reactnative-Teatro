// ===== SEMANA 05 · INICIO =====
import { nextShowDate } from '../../../utils/nextShowDate';
// ===== SEMANA 05 · FIN =====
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

const priceSchema = z
  .number()
  .int()
  .positive('El precio debe ser mayor que cero.')
  .max(1_000_000, 'El precio no puede superar 1.000.000 COP.');
const seatsSchema = z.number().int().min(0, 'El aforo no puede ser negativo.');
const ratingSchema = z
  .number()
  .min(0, 'La calificación mínima es 0.')
  .max(5, 'La calificación máxima es 5.');

function numericInput(required: string) {
  return z
    .string()
    .trim()
    .min(1, required)
    .max(32, 'El número es demasiado largo.')
    .pipe(z.string().regex(/^-?\d+(?:\.\d+)?$/, 'Ingresa un número válido.'))
    .transform(Number);
}

const playFields = {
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

  duration: z
    .string()
    .trim()
    .regex(DURATION_PATTERN, 'Usa el formato "120 min".')
    .refine((value) => Number.parseInt(value, 10) > 0, 'La duración debe ser mayor que cero.'),

  imageUri: z
    .string()
    .trim()
    .max(2048, 'La URL no puede superar 2048 caracteres.')
    .pipe(
      z.url({
        protocol: __DEV__ ? /^https?$/ : /^https$/,
        error: 'Ingresa una URL HTTPS para el afiche.',
      }),
    ),

  synopsis: z
    .string()
    .trim()
    .min(20, 'La sinopsis debe tener al menos 20 caracteres.')
    .max(600, 'La sinopsis no puede superar 600 caracteres.'),
};

function validateCapacity(data: Pick<Item, 'hall' | 'availableSeats'>, ctx: z.RefinementCtx) {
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
}

export const playSchema = z
  .strictObject({
    ...playFields,
    price: numericInput('El precio es obligatorio.').pipe(priceSchema),
    availableSeats: numericInput('El aforo es obligatorio.').pipe(seatsSchema),
    rating: numericInput('La calificación es obligatoria.').pipe(ratingSchema),
  })
  .superRefine(validateCapacity);

// Las versiones anteriores de la API pueden enviar identificadores numéricos
// y números representados como texto. Los vacíos siguen siendo inválidos.
function storedNumber(schema: z.ZodNumber) {
  return z.union([z.number(), numericInput('Ingresa un número.')]).pipe(schema);
}

export const storedPlaySchema = z
  .object({
    ...playFields,
    // Una obra histórica puede tener un afiche HTTP. Conserva la ficha con una imagen segura.
    imageUri: z.preprocess(
      (value) =>
        !__DEV__ && typeof value === 'string' && /^http:\/\//i.test(value.trim())
          ? DEFAULT_PLAY_IMAGE
          : value,
      playFields.imageUri,
    ),
    id: z.union([z.string().trim().min(1), z.number().int()]).transform(String),
    price: storedNumber(priceSchema),
    availableSeats: storedNumber(seatsSchema),
    rating: storedNumber(ratingSchema),
  })
  .superRefine(validateCapacity);

export type PlayFormInput = z.input<typeof playSchema>;

export type PlayFormValues = z.infer<typeof playSchema>;

export function createPlayDefaults(now = new Date()): PlayFormInput {
  return {
    name: '',
    subtitle: '',
    genre: 'Drama',
    hall: 'Sala Principal',
    date: nextShowDate(now),
    time: '20:00',
    price: '',
    duration: '120 min',
    availableSeats: '40',
    rating: '4.5',
    imageUri: DEFAULT_PLAY_IMAGE,
    synopsis: '',
  };
}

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
