// ===== SEMANA 07 · INICIO =====
export const logger = {
  debug(message: string, error?: unknown): void {
    if (__DEV__ && process.env.EXPO_PUBLIC_VERBOSE_LOGS === '1') console.debug(message, error);
  },
  warn(message: string): void {
    if (__DEV__) console.warn(message);
  },
};
// ===== SEMANA 07 · FIN =====
