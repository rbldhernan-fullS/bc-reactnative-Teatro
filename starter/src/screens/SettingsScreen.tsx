import { notify } from '../platform/notify';
// ===== SEMANA 01 · INICIO =====
import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
// ===== SEMANA 01 · FIN =====
// ===== SEMANA 03 · INICIO =====
import { SafeAreaView } from 'react-native-safe-area-context';
// ===== SEMANA 03 · FIN =====
// ===== SEMANA 07 · INICIO =====
import * as SecureStore from '../services/secureStore';
// ===== SEMANA 07 · FIN =====
// ===== SEMANA 03 · INICIO =====
import { Ionicons } from '@expo/vector-icons';
// ===== SEMANA 03 · FIN =====

// ===== SEMANA 07 · INICIO =====
import { ITEMS_PER_PAGE_OPTIONS, usePreferences } from '../hooks/usePreferences';
import type { ItemsPerPage, SortOrder } from '../hooks/usePreferences';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../theme';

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

interface SwitchRowProps {
  label: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

function SwitchRow({
  label,
  description,
  value,
  onValueChange,
}: SwitchRowProps): React.JSX.Element {
  return (
    <View style={styles.row}>
      <View style={styles.rowInfo}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowDesc}>{description}</Text>
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: COLORS.border, true: COLORS.accent }}
        thumbColor={COLORS.background}
        ios_backgroundColor={COLORS.border}
        accessibilityLabel={label}
      />
    </View>
  );
}

interface SegmentOption<T extends string | number> {
  label: string;
  value: T;
}

interface SegmentedControlProps<T extends string | number> {
  label: string;
  description: string;
  value: T;
  options: readonly SegmentOption<T>[];
  onChange: (value: T) => void;
}

function SegmentedControl<T extends string | number>({
  label,
  description,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>): React.JSX.Element {
  return (
    <View style={styles.preferenceBlock}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowDesc}>{description}</Text>

      <View style={styles.segmented}>
        {options.map((option) => {
          const isActive = option.value === value;

          return (
            <Pressable
              key={String(option.value)}
              style={({ pressed }) => [
                styles.segment,
                isActive && styles.segmentActive,
                pressed && styles.segmentPressed,
              ]}
              onPress={() => onChange(option.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`${label}: ${option.label}`}
            >
              <Text style={[styles.segmentText, isActive && styles.segmentTextActive]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

interface SecureActionProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'danger';
  disabled?: boolean;
}

function SecureAction({
  label,
  icon,
  onPress,
  variant = 'outline',
  disabled = false,
}: SecureActionProps): React.JSX.Element {
  const iconColor =
    variant === 'primary' ? COLORS.background : variant === 'danger' ? COLORS.error : COLORS.accent;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.actionButton,
        variant === 'primary' && styles.actionPrimary,
        variant === 'danger' && styles.actionDanger,
        pressed && !disabled && styles.actionPressed,
        disabled && styles.actionDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      <Ionicons name={icon} size={SIZES.iconSm} color={iconColor} />
      <Text
        style={[
          styles.actionText,
          variant === 'primary' && styles.actionTextPrimary,
          variant === 'danger' && styles.actionTextDanger,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const SORT_OPTIONS: readonly SegmentOption<SortOrder>[] = [
  { label: 'A → Z', value: 'asc' },
  { label: 'Z → A', value: 'desc' },
];

const PAGE_OPTIONS: readonly SegmentOption<ItemsPerPage>[] = ITEMS_PER_PAGE_OPTIONS.map((size) => ({
  label: `${size} por página`,
  value: size,
}));

export function SettingsScreen(): React.JSX.Element {
  const {
    sortOrder,
    setSortOrder,
    compactMode,
    setCompactMode,
    itemsPerPage,
    setItemsPerPage,
    onlyAvailable,
    setOnlyAvailable,
    resetPreferences,
  } = usePreferences();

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

  const handleResetPreferences = useCallback((): void => {
    resetPreferences();
    notify(
      'Preferencias restablecidas',
      'La cartelera vuelve al orden A → Z, sin modo compacto y con todas las funciones.',
    );
  }, [resetPreferences]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Ionicons name="options-outline" size={SIZES.iconLg} color={COLORS.accent} />
          <Text style={styles.headerTitle}>Ajustes</Text>
        </View>
        <Text style={styles.headerSubtitle}>
          Preferencias de la cartelera y seguridad del dispositivo
        </Text>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Preferencias de la cartelera</Text>
        <Text style={styles.sectionHint}>
          Se guardan con MMKV y se aplican al instante, sin botón de guardar ni reiniciar la app.
        </Text>

        <SwitchRow
          label="Modo compacto"
          description="Afiche más bajo y menos datos por obra en la lista."
          value={compactMode}
          onValueChange={setCompactMode}
        />

        <SwitchRow
          label="Solo funciones con butacas"
          description="Oculta las obras agotadas de la cartelera."
          value={onlyAvailable}
          onValueChange={setOnlyAvailable}
        />

        <SegmentedControl
          label="Orden de la lista"
          description="Ordena alfabéticamente por título de la obra."
          value={sortOrder}
          options={SORT_OPTIONS}
          onChange={setSortOrder}
        />

        <SegmentedControl
          label="Obras por página"
          description="Controla cuántas tarjetas se cargan antes de usar «Mostrar más»."
          value={itemsPerPage}
          options={PAGE_OPTIONS}
          onChange={setItemsPerPage}
        />

        <Pressable
          style={({ pressed }) => [styles.resetButton, pressed && styles.resetButtonPressed]}
          onPress={handleResetPreferences}
          accessibilityRole="button"
          accessibilityLabel="Restablecer preferencias"
        >
          <Ionicons name="refresh-outline" size={SIZES.iconSm} color={COLORS.textSecondary} />
          <Text style={styles.resetButtonText}>Restablecer preferencias</Text>
        </Pressable>

        <Text style={styles.sectionTitle}>
          {isWeb ? 'Almacenamiento de demostración (localStorage)' : 'Seguridad (SecureStore)'}
        </Text>
        <Text style={styles.sectionHint}>
          {isWeb
            ? 'El código de demostración se guarda en localStorage del navegador sin cifrado.'
            : 'El código de taquilla se cifra con Keychain (iOS) o Keystore (Android).'}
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

        <Text style={styles.sectionTitle}>Almacenamiento de la app</Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoLine}>
            <Text style={styles.infoStrong}>MMKV</Text> · preferencias sincrónicas de la cartelera.
          </Text>
          <Text style={styles.infoLine}>
            <Text style={styles.infoStrong}>AsyncStorage</Text> · copia de la cartelera para
            mostrarla sin red.
          </Text>
          <Text style={styles.infoLine}>
            {isWeb
              ? 'localStorage · código de demostración del navegador.'
              : 'SecureStore · código de taquilla cifrado por el sistema.'}
          </Text>
        </View>

        <View style={styles.nativeNotice}>
          <Ionicons name="phone-portrait-outline" size={SIZES.iconSm} color={COLORS.textMuted} />
          <Text style={styles.nativeNoticeText}>
            MMKV requiere un build nativo: ejecuta `pnpm prebuild` y luego `pnpm android` o `pnpm
            ios`.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.base,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.accent,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xxs,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.base,
    paddingBottom: SPACING.xxl,
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  sectionHint: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textMuted,
    lineHeight: TYPOGRAPHY.lineHeight.base,
    marginBottom: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  rowInfo: {
    flex: 1,
  },
  rowLabel: {
    fontSize: TYPOGRAPHY.size.base,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textPrimary,
  },
  rowDesc: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textMuted,
    marginTop: SPACING.xxs,
    lineHeight: TYPOGRAPHY.lineHeight.base,
  },
  preferenceBlock: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  segmented: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  segment: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.surfaceAlt,
  },
  segmentActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  segmentPressed: {
    opacity: 0.8,
  },
  segmentText: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.background,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.xs,
  },
  resetButtonPressed: {
    opacity: 0.6,
  },
  resetButtonText: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textSecondary,
  },
  secureCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.accentDim,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  secureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  secureIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secureHeaderText: {
    flex: 1,
  },
  statusBadge: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.bold,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  statusSaved: {
    color: COLORS.success,
    backgroundColor: '#1f3323',
  },
  statusEmpty: {
    color: COLORS.textMuted,
    backgroundColor: COLORS.surfaceAlt,
  },
  maskedBox: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.xxs,
  },
  maskedLabel: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: TYPOGRAPHY.letterSpacing.wide,
  },
  maskedValue: {
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.accent,
    letterSpacing: 1,
  },
  secureActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.accent,
    backgroundColor: COLORS.surfaceAlt,
  },
  actionPrimary: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  actionDanger: {
    borderColor: COLORS.error,
  },
  actionPressed: {
    opacity: 0.7,
  },
  actionDisabled: {
    opacity: 0.5,
  },
  actionText: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.accent,
  },
  actionTextPrimary: {
    color: COLORS.background,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  actionTextDanger: {
    color: COLORS.error,
  },
  secureNote: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  infoBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  infoLine: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeight.base,
  },
  infoStrong: {
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.accent,
  },
  nativeNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    marginTop: SPACING.sm,
  },
  nativeNoticeText: {
    flex: 1,
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textMuted,
    lineHeight: TYPOGRAPHY.lineHeight.base,
  },
});
// ===== SEMANA 07 · FIN =====
