// ===== SEMANA 07 · INICIO =====
import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, SIZES } from '../../../theme';
import { notify } from '../../../platform/notify';
import * as SecureStore from '../../../services/secureStore';
import { SecureAction } from './SecureAction';
import { styles } from '../styles';

const SENSITIVE_KEY = 'teatro_taquilla_access_code';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateAccessCode(): string {
  let code = 'TC';

  for (let index = 0; index < 8; index += 1) {
    if (index === 4) {
      code += '-';
    }

    const randomIndex = Math.floor(Math.random() * CODE_ALPHABET.length);
    code += CODE_ALPHABET[randomIndex];
  }

  return code;
}

function maskSecret(value: string): string {
  if (value.length <= 6) {
    return '••••••';
  }

  return `${value.slice(0, 3)}•••${value.slice(-3)}`;
}

/**
 * Sección de seguridad: genera, lee y borra un código de taquilla cifrado con
 * SecureStore. El valor completo nunca llega a la interfaz, solo la versión
 * enmascarada.
 */
export function SecuritySection(): React.JSX.Element {
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [maskedValue, setMaskedValue] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    void SecureStore.getItemAsync(SENSITIVE_KEY)
      .then((value) => {
        if (isMounted) {
          setIsSaved(value !== null);
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsSaved(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const isWeb = Platform.OS === 'web';
  const storageName = isWeb ? 'localStorage' : 'SecureStore';

  const handleSaveSensitive = useCallback(async (): Promise<void> => {
    setIsBusy(true);

    try {
      const accessCode = generateAccessCode();
      await SecureStore.setItemAsync(SENSITIVE_KEY, accessCode);

      const storedCode = await SecureStore.getItemAsync(SENSITIVE_KEY);
      if (storedCode !== accessCode) {
        setIsSaved(storedCode !== null);
        setMaskedValue(storedCode ? maskSecret(storedCode) : null);
        notify(
          'No se pudo guardar',
          `El código no quedó confirmado en ${storageName}. Revisa permisos o espacio disponible.`,
        );
        return;
      }

      setIsSaved(true);
      setMaskedValue(maskSecret(storedCode));

      notify(
        'Código guardado',
        isWeb
          ? 'El código de demostración se guardó en localStorage del navegador.'
          : 'El código de taquilla quedó cifrado en SecureStore.',
      );
    } catch {
      notify(
        'No se pudo guardar',
        `No fue posible escribir en ${storageName} (almacenamiento bloqueado o cuota agotada).`,
      );
    } finally {
      setIsBusy(false);
    }
  }, [isWeb, storageName]);

  const handleReadSensitive = useCallback(async (): Promise<void> => {
    setIsBusy(true);

    try {
      const storedCode = await SecureStore.getItemAsync(SENSITIVE_KEY);

      if (storedCode) {
        setIsSaved(true);
        setMaskedValue(maskSecret(storedCode));
        return;
      }

      setIsSaved(false);
      setMaskedValue(null);
      notify(
        'Sin código guardado',
        'Genera y guarda un código de taquilla para verlo enmascarado.',
      );
    } catch {
      notify(
        'No se pudo leer',
        `No fue posible acceder a ${storageName} en este navegador o dispositivo.`,
      );
    } finally {
      setIsBusy(false);
    }
  }, [storageName]);

  const handleDeleteSensitive = useCallback(async (): Promise<void> => {
    setIsBusy(true);

    try {
      await SecureStore.deleteItemAsync(SENSITIVE_KEY);
      const remaining = await SecureStore.getItemAsync(SENSITIVE_KEY);

      if (remaining !== null) {
        setIsSaved(true);
        setMaskedValue(maskSecret(remaining));
        notify('No se pudo eliminar', `El código sigue presente en ${storageName}.`);
        return;
      }

      setIsSaved(false);
      setMaskedValue(null);
      notify('Código eliminado', `El código fue borrado de ${storageName}.`);
    } catch {
      notify(
        'No se pudo eliminar',
        `No fue posible borrar el código de ${storageName} en este navegador o dispositivo.`,
      );
    } finally {
      setIsBusy(false);
    }
  }, [storageName]);

  return (
    <>
      <Text style={styles.sectionTitle}>
        {isWeb ? 'Almacenamiento de demostración (localStorage)' : 'Seguridad (SecureStore)'}
      </Text>
      <Text style={styles.sectionHint}>
        {isWeb
          ? 'En web este código de demostración se guarda en localStorage del navegador (sin cifrado de hardware). En iOS/Android usa Keychain o Keystore.'
          : 'El código de acceso de taquilla se cifra en Keychain (iOS) o Keystore (Android). Nunca se guarda en MMKV ni en AsyncStorage.'}
      </Text>

      <View style={styles.secureCard}>
        <View style={styles.secureHeader}>
          <View style={styles.secureIcon}>
            <Ionicons name="lock-closed" size={SIZES.iconMd} color={COLORS.accent} />
          </View>

          <View style={styles.secureHeaderText}>
            <Text style={styles.rowLabel}>Código de acceso de taquilla</Text>
            <Text style={styles.rowDesc}>Se genera un código nuevo cada vez que guardas.</Text>
          </View>

          <Text style={[styles.statusBadge, isSaved ? styles.statusSaved : styles.statusEmpty]}>
            {isSaved ? 'Guardado' : 'Sin guardar'}
          </Text>
        </View>

        {maskedValue && (
          <View style={styles.maskedBox}>
            <Text style={styles.maskedLabel}>Valor leído (enmascarado)</Text>
            <Text style={styles.maskedValue}>{maskedValue}</Text>
          </View>
        )}

        <View style={styles.secureActions}>
          <SecureAction
            label="Generar y guardar"
            icon="save-outline"
            onPress={() => {
              void handleSaveSensitive();
            }}
            variant="primary"
            disabled={isBusy}
          />
          <SecureAction
            label="Leer"
            icon="eye-outline"
            onPress={() => {
              void handleReadSensitive();
            }}
            disabled={isBusy}
          />
          <SecureAction
            label="Eliminar"
            icon="trash-outline"
            onPress={() => {
              void handleDeleteSensitive();
            }}
            variant="danger"
            disabled={isBusy}
          />
        </View>

        <Text style={styles.secureNote}>
          El código completo nunca se muestra en pantalla: solo una versión enmascarada.
        </Text>
      </View>
    </>
  );
}
// ===== SEMANA 07 · FIN =====
