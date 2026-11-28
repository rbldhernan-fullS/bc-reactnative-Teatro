// ===== SEMANA 07 · INICIO =====
import * as SecureStore from './secureStore';
import { logger } from '../utils/logger';
// ===== SEMANA 07 · FIN =====

// ===== SEMANA 08 · INICIO =====
import type { AuthTokens } from '../types';

const TOKEN_KEYS = {
  ACCESS: 'teatro_access_token',
  REFRESH: 'teatro_refresh_token',
} as const;

// Las escrituras asíncronas de una sesión anterior deben terminar antes del
// borrado o la escritura del siguiente socio, también en SecureStore nativo.
let pendingWrite = Promise.resolve();

function writeInOrder(operation: () => Promise<void>): Promise<void> {
  const result = pendingWrite.then(operation);
  pendingWrite = result.catch(() => undefined);
  return result;
}

export function saveTokens(tokens: AuthTokens): Promise<void> {
  return writeInOrder(async () => {
    try {
      await Promise.all([
        SecureStore.setItemAsync(TOKEN_KEYS.ACCESS, tokens.accessToken),
        SecureStore.setItemAsync(TOKEN_KEYS.REFRESH, tokens.refreshToken),
      ]);
    } catch (error) {
      // Si el almacenamiento está bloqueado o lleno, la sesión continúa en memoria.
      logger.debug('No se pudieron persistir los tokens; la sesión continúa en memoria', error);
    }
  });
}

export async function getAccessToken(): Promise<string | null> {
  await pendingWrite;

  try {
    return await SecureStore.getItemAsync(TOKEN_KEYS.ACCESS);
  } catch (error) {
    logger.debug('No se pudo leer el access token', error);
    return null;
  }
}

export async function getRefreshToken(): Promise<string | null> {
  await pendingWrite;

  try {
    return await SecureStore.getItemAsync(TOKEN_KEYS.REFRESH);
  } catch (error) {
    logger.debug('No se pudo leer el refresh token', error);
    return null;
  }
}

export function clearTokens(): Promise<void> {
  return writeInOrder(async () => {
    try {
      await Promise.all([
        SecureStore.deleteItemAsync(TOKEN_KEYS.ACCESS),
        SecureStore.deleteItemAsync(TOKEN_KEYS.REFRESH),
      ]);
    } catch (error) {
      logger.debug('No se pudieron borrar los tokens almacenados', error);
    }
  });
}
// ===== SEMANA 08 · FIN =====
