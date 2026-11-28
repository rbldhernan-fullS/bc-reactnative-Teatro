// ===== SEMANA 01 · INICIO =====
import React, { useEffect } from 'react';
// ===== SEMANA 01 · FIN =====

// ===== SEMANA 08 · INICIO =====
import { useAuthStore } from '../stores/authStore';
import { restoreRequestedPath } from './linking';
import { AppNavigator } from './AppNavigator';
import { AuthNavigator } from './AuthNavigator';
// ===== SEMANA 08 · FIN =====

// ===== SEMANA 03 · INICIO =====
export function RootNavigator(): React.JSX.Element {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) restoreRequestedPath();
  }, [isAuthenticated]);

  return isAuthenticated ? <AppNavigator /> : <AuthNavigator />;
}
// ===== SEMANA 03 · FIN =====
