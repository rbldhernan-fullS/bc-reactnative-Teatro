// ===== SEMANA 05 · INICIO =====
import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
// ===== SEMANA 05 · FIN =====

// ===== SEMANA 08 · INICIO =====
import { tokensSchema } from './authResponse';
import type { AuthTokens } from '../types';
import { getAccessToken, getRefreshToken, saveTokens } from './tokenService';

export const AUTH_BASE_URL = 'https://dummyjson.com';

const AUTH_TIMEOUT_MS = 15_000;

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
} as const;

export const authClient = axios.create({
  baseURL: AUTH_BASE_URL,
  timeout: AUTH_TIMEOUT_MS,
  headers: JSON_HEADERS,
});

type TokenRefreshListener = (tokens: AuthTokens) => void;
let listener: TokenRefreshListener | null = null;
let version = 0;
let activeRefresh: Promise<AuthTokens> | null = null;

export function getSessionVersion(): number {
  return version;
}

export function beginSessionChange(): number {
  activeRefresh = null;
  return ++version;
}

export function setTokenRefreshListener(callback: TokenRefreshListener): void {
  listener = callback;
}

class RejectedRenewal extends Error {}

export function isUnauthorizedError(error: unknown): boolean {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  return error instanceof RejectedRenewal || status === 401 || status === 403;
}

async function performRefresh(origin: number): Promise<AuthTokens> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) throw new RejectedRenewal('Falta la credencial de renovación.');

  let tokens: AuthTokens;
  try {
    const { data } = await authClient.post<unknown>('/auth/refresh', {
      refreshToken,
      expiresInMins: 30,
    });
    tokens = tokensSchema.parse(data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 400) {
      throw new RejectedRenewal('Credencial de renovación rechazada.');
    }
    throw error;
  }

  if ((await getRefreshToken()) !== refreshToken || origin !== version) {
    throw new Error('La sesión cambió durante la renovación.');
  }
  await saveTokens(tokens);
  if (origin !== version) throw new Error('La sesión cambió durante la renovación.');
  listener?.(tokens);
  return tokens;
}

export function refreshAuthTokens(): Promise<AuthTokens> {
  const origin = version;
  activeRefresh ??= performRefresh(origin).finally(() => {
    if (origin === version) activeRefresh = null;
  });
  return activeRefresh;
}

interface SessionRequest extends InternalAxiosRequestConfig {
  sessionVersion?: number;
  retried?: boolean;
}

authClient.interceptors.request.use(async (config: SessionRequest) => {
  if (config.url !== '/auth/me') return config;
  config.sessionVersion ??= version;
  const tokens = await getAccessToken();
  if (config.sessionVersion !== version) throw new Error('La sesión cambió durante la petición.');
  if (tokens) config.headers.set('Authorization', 'Bearer ' + tokens);
  return config;
});

authClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;
    const request = error.config as SessionRequest | undefined;
    if (
      error.response?.status !== 401 ||
      request?.url !== '/auth/me' ||
      request.retried ||
      request.sessionVersion !== version
    )
      throw error;

    request.retried = true;
    await refreshAuthTokens();
    return authClient(request);
  },
);
// ===== SEMANA 08 · FIN =====
