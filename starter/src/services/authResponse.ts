// ===== SEMANA 08 · INICIO =====
import { z } from 'zod';

const token = z.string().min(1).max(16384).regex(/^\S+$/);
export const tokensSchema = z.object({ accessToken: token, refreshToken: token });

export const profileSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().trim().min(1).max(100),
  email: z.string().max(254).pipe(z.email()),
  firstName: z.string().trim().min(1).max(120),
  lastName: z.string().trim().min(1).max(120),
  image: z
    .string()
    .max(2048)
    .pipe(z.url({ protocol: /^https$/ }))
    .optional()
    .catch(undefined),
});

export const sessionSchema = profileSchema.extend(tokensSchema.shape);
// ===== SEMANA 08 · FIN =====
