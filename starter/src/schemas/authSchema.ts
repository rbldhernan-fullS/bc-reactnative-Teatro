// ===== SEMANA 06 · INICIO =====
import { z } from 'zod';
// ===== SEMANA 06 · FIN =====

// ===== SEMANA 08 · INICIO =====
const usernameField = z
  .string()
  .trim()
  .min(2, 'El usuario debe tener al menos 2 caracteres.')
  .max(50, 'El usuario no puede superar 50 caracteres.')
  .regex(/^[a-zA-Z0-9._-]+$/, 'Usa solo letras, números, punto, guion o guion bajo.');

const passwordField = z
  .string()
  .min(6, 'La contraseña debe tener al menos 6 caracteres.')
  .max(100, 'La contraseña no puede superar 100 caracteres.');

export const loginSchema = z.strictObject({
  username: z
    .string()
    .trim()
    .min(1, 'Ingresa tus credenciales.')
    .max(50, 'Revisa tus credenciales.'),
  password: z.string().min(1, 'Ingresa tus credenciales.').max(100, 'Revisa tus credenciales.'),
});

export const registerSchema = z
  .strictObject({
    firstName: z
      .string()
      .trim()
      .min(2, 'El nombre debe tener al menos 2 caracteres.')
      .max(50, 'El nombre no puede superar 50 caracteres.'),
    lastName: z
      .string()
      .trim()
      .min(2, 'El apellido debe tener al menos 2 caracteres.')
      .max(50, 'El apellido no puede superar 50 caracteres.'),
    username: usernameField,
    email: z
      .string()
      .trim()
      .max(254)
      .toLowerCase()
      .pipe(z.email('Ingresa un correo electrónico válido.')),
    password: passwordField,
    confirmPassword: z.string().max(100, 'La confirmación es demasiado larga.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
// ===== SEMANA 08 · FIN =====
