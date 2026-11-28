// ===== SEMANA 06 · INICIO =====
import type { LinkingOptions } from '@react-navigation/native';

import type { RootTabParamList } from './types';

/**
 * Enlaces profundos de la app (Semana 06).
 *
 * - `/` → cartelera
 * - `/obra/:id` → ficha de la obra
 * - `/obra/nueva` → formulario de creación
 * - `/obra/:id/editar` → edición de la obra
 * - `/guardados` → obras guardadas
 */
function getPrefixes(): string[] {
  if (typeof window === 'undefined' || !window.location?.origin) {
    return ['/'];
  }

  const { origin } = window.location;
  return [origin, `${origin}/`];
}

export const linking: LinkingOptions<RootTabParamList> = {
  prefixes: getPrefixes(),
  config: {
    screens: {
      Home: {
        initialRouteName: 'HomeList',
        screens: {
          HomeList: '',
          Create: 'obra/nueva',
          HomeDetail: 'obra/:id',
          Edit: 'obra/:id/editar',
        },
      },
      Saved: 'guardados',
    },
  },
};
// ===== SEMANA 06 · FIN =====
