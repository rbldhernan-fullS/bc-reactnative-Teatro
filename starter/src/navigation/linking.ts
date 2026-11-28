// ===== SEMANA 07 · INICIO =====
import type { LinkingOptions } from '@react-navigation/native';
import type { RootTabParamList } from './types';

export const linking: LinkingOptions<RootTabParamList> = {
  prefixes: typeof window === 'undefined' ? [] : [window.location.origin],
  config: {
    screens: {
      Home: {
        initialRouteName: 'HomeList',
        screens: {
          HomeList: '',
          HomeDetail: 'obra/:id',
          Create: 'obra/nueva',
          Edit: 'obra/:id/editar',
        },
      },
      Saved: 'guardados',
      Settings: 'ajustes',
    },
  },
};
// ===== SEMANA 07 · FIN =====
