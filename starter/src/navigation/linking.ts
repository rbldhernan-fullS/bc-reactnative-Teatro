// ===== SEMANA 12 · INICIO =====
import { getStateFromPath, type LinkingOptions } from '@react-navigation/native';

import { useAuthStore } from '../stores/authStore';
import type { RootTabParamList } from './types';

let pendingAuthRedirectPath: string | null = null;

function shouldPreserveWebPath(pathname: string): boolean {
  return pathname.length > 1 && pathname !== '/login' && pathname !== '/register';
}

export function consumePendingAuthRedirectState(): ReturnType<typeof getStateFromPath> | null {
  if (!pendingAuthRedirectPath) {
    return null;
  }

  const targetPath = pendingAuthRedirectPath;
  pendingAuthRedirectPath = null;
  return getStateFromPath(targetPath, linking.config);
}

/**
 * Enlaces profundos de la app.
 *
 * En web cada pestaña y cada ficha tienen URL propia, así que se puede
 * compartir o recargar una obra concreta:
 *
 * - `/` → cartelera
 * - `/obra/:id` → ficha de la obra
 * - `/obra/nueva` → formulario de creación
 * - `/obra/:id/editar` → edición
 * - `/obra/:id/butacas` → mapa de butacas
 * - `/guardados`, `/perfil`, `/ajustes` → pestañas
 *
 * Los prefijos se calculan del origen real del navegador porque la app no
 * declara un esquema nativo (`teatrocolon://`); así la misma configuración
 * sirve en `localhost` y en el dominio publicado.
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
  getInitialURL(): string | null {
    if (typeof window === 'undefined' || !window.location) {
      return null;
    }

    const { pathname, search, href } = window.location;

    if (!useAuthStore.getState().isAuthenticated && shouldPreserveWebPath(pathname)) {
      pendingAuthRedirectPath = `${pathname}${search}`;
      return null;
    }

    return href;
  },
  config: {
    screens: {
      Home: {
        initialRouteName: 'HomeList',
        screens: {
          HomeList: '',
          Create: 'obra/nueva',
          HomeDetail: 'obra/:id',
          Edit: 'obra/:id/editar',
          SeatMap: 'obra/:id/butacas',
        },
      },
      Saved: 'guardados',
      Profile: 'perfil',
      Settings: 'ajustes',
    },
  },
};
// ===== SEMANA 12 · FIN =====
