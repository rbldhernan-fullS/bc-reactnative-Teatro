// ===== SEMANA 07 · INICIO =====
const PREFIX = 'teatro-secure:';

function requireLocalStorage(): Storage {
  const storage = globalThis.localStorage ?? null;

  if (!storage) {
    throw new Error('El almacenamiento local del navegador no está disponible.');
  }

  return storage;
}

export async function isAvailableAsync(): Promise<boolean> {
  try {
    return globalThis.localStorage !== undefined && globalThis.localStorage !== null;
  } catch {
    return false;
  }
}

export async function getItemAsync(key: string): Promise<string | null> {
  return requireLocalStorage().getItem(PREFIX + key);
}

export async function setItemAsync(key: string, value: string): Promise<void> {
  requireLocalStorage().setItem(PREFIX + key, value);
}

export async function deleteItemAsync(key: string): Promise<void> {
  requireLocalStorage().removeItem(PREFIX + key);
}
// ===== SEMANA 07 · FIN =====
