// ===== SEMANA 11 · INICIO =====
import {
  createNavigationContainerRef,
  getStateFromPath,
  type LinkingOptions,
} from '@react-navigation/native';
import { useAuthStore } from '../stores/authStore';
import type { RootTabParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootTabParamList>();
let pendingAuthPath: string | null = null;

export function restoreRequestedPath(): void {
  if (!navigationRef.isReady() || !pendingAuthPath) return;
  const path = pendingAuthPath;
  pendingAuthPath = null;
  const state = getStateFromPath(path, linking.config);
  if (state) navigationRef.resetRoot(state);
}

export const linking: LinkingOptions<RootTabParamList> = {
  prefixes: typeof window === 'undefined' ? [] : [window.location.origin],
  getStateFromPath(path, options) {
    const state = getStateFromPath(path, options);
    if (state && typeof window !== 'undefined' && !useAuthStore.getState().isAuthenticated) {
      if (window.location.pathname !== '/') pendingAuthPath = path;
      return undefined;
    }
    return state;
  },
  config: {
    screens: {
      Home: {
        initialRouteName: 'HomeList',
        screens: {
          HomeList: '',
          HomeDetail: 'obra/:id',
          Create: 'obra/nueva',
          Edit: 'obra/:id/editar',
          SeatMap: 'obra/:id/butacas',
        },
      },
      Saved: 'guardados',
      Settings: 'ajustes',
      Profile: 'perfil',
    },
  },
};
// ===== SEMANA 11 · FIN =====
