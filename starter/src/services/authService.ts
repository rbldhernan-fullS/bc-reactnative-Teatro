// ===== SEMANA 05 · INICIO =====
import axios from 'axios';
// ===== SEMANA 05 · FIN =====

// ===== SEMANA 08 · INICIO =====
import { profileSchema, sessionSchema } from './authResponse';
import type { AuthSession, AuthUser, LoginCredentials, RegisterData } from '../types';
import { authClient } from './authClient';

const REGISTER_DELAY_MS = 700;

export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  const { data } = await authClient.post<unknown>('/auth/login', {
    username: credentials.username,
    password: credentials.password,
    expiresInMins: 30,
  });

  return sessionSchema.parse(data);
}

export async function register(payload: RegisterData): Promise<AuthUser> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, REGISTER_DELAY_MS);
  });

  return {
    id: Date.now(),
    username: payload.username,
    email: payload.email,
    firstName: payload.firstName,
    lastName: payload.lastName,
  };
}

export async function getProfile(): Promise<AuthUser> {
  const { data } = await authClient.get<unknown>('/auth/me');
  return profileSchema.parse(data);
}

export function extractAuthUser(session: AuthSession): AuthUser {
  return {
    id: session.id,
    username: session.username,
    email: session.email,
    firstName: session.firstName,
    lastName: session.lastName,
    image: session.image,
  };
}

export function getAuthErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'No pudimos conectar con el servicio de autenticación. Revisa tu conexión a internet.';
    }

    if (error.response.status === 400 || error.response.status === 401) {
      return 'Usuario o contraseña incorrectos. Verifica tus datos e intenta de nuevo.';
    }

    return 'El servicio de autenticación no pudo completar la operación.';
  }

  return 'No pudimos verificar la respuesta de autenticación.';
}
// ===== SEMANA 08 · FIN =====
