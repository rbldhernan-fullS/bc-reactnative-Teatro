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

// undefined permite leer una sesión anterior del dispositivo. null bloquea
// credenciales obsoletas después de cerrar la sesión en este proceso.
let memoryTokens: AuthTokens | null | undefined;

async function finishStorageOperations(operations: Promise<void>[]): Promise<void> {
  const results = await Promise.allSettled(operations);
  for (const result of results) {
    if (result.status === 'rejected') throw result.reason;
  }
}

async function deleteStoredTokens(): Promise<void> {
  await finishStorageOperations([
    SecureStore.deleteItemAsync(TOKEN_KEYS.ACCESS),
    SecureStore.deleteItemAsync(TOKEN_KEYS.REFRESH),
  ]);
}

export function saveTokens(tokens: AuthTokens): Promise<void> {
  return writeInOrder(async () => {
    memoryTokens = tokens;
    try {
      await finishStorageOperations([
        SecureStore.setItemAsync(TOKEN_KEYS.ACCESS, tokens.accessToken),
        SecureStore.setItemAsync(TOKEN_KEYS.REFRESH, tokens.refreshToken),
      ]);
    } catch (error) {
      logger.debug('Los tokens de esta sesión se mantienen en memoria', error);
      // Una escritura parcial puede mezclar las credenciales de dos cuentas.
      try {
        await deleteStoredTokens();
      } catch (cleanupError) {
        logger.debug('No se pudo retirar la copia anterior de los tokens', cleanupError);
      }
    }
  });
}

export async function getAccessToken(): Promise<string | null> {
  await pendingWrite;
  return memoryTokens === undefined
    ? SecureStore.getItemAsync(TOKEN_KEYS.ACCESS)
    : (memoryTokens?.accessToken ?? null);
}

export async function getRefreshToken(): Promise<string | null> {
  await pendingWrite;
  return memoryTokens === undefined
    ? SecureStore.getItemAsync(TOKEN_KEYS.REFRESH)
    : (memoryTokens?.refreshToken ?? null);
}

export function clearTokens(force = false): Promise<void> {
  return writeInOrder(async () => {
    if (force) memoryTokens = null;
    await deleteStoredTokens();
    memoryTokens = null;
  });
}
// ===== SEMANA 08 · FIN =====
