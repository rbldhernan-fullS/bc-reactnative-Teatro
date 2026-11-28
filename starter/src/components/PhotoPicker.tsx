// ===== SEMANA 01 · INICIO =====
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
// ===== SEMANA 01 · FIN =====
// ===== SEMANA 03 · INICIO =====
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
// ===== SEMANA 03 · FIN =====
// ===== SEMANA 11 · INICIO =====
import * as ImagePicker from 'expo-image-picker';
import { z } from 'zod';

import { usePosterStore } from '../stores/posterStore';
import { notify } from '../platform/notify';
import { pickPosterFile } from '../platform/pickPosterFile';
import type { HomeStackParamList } from '../navigation/types';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../theme';

const MAX_POSTER_BYTES = 5 * 1024 * 1024;

/**
 * El asset de la galería puede no traer `mimeType` ni `fileSize` en web, así
 * que solo se validan cuando existen. La URI siempre es obligatoria.
 */
const posterAssetSchema = z.object({
  uri: z.string().min(1, 'La imagen no tiene una ruta válida.'),
  mimeType: z
    .string()
    .refine((value) => value.startsWith('image/'), 'El archivo debe ser una imagen.')
    .nullish(),
  fileSize: z
    .number()
    .int()
    .positive()
    .max(MAX_POSTER_BYTES, 'La imagen no puede superar 5 MB.')
    .nullish(),
});

type PhotoPickerNavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface PhotoPickerProps {
  targetId: string;
  fallbackUri: string;
  showPreview?: boolean;
}

export function PhotoPicker({
  targetId,
  fallbackUri,
  showPreview = true,
}: PhotoPickerProps): React.JSX.Element {
  const navigation = useNavigation<PhotoPickerNavigationProp>();
  const poster = usePosterStore((state) => state.posters[targetId]);
  const setPoster = usePosterStore((state) => state.setPoster);
  const removePoster = usePosterStore((state) => state.removePoster);

  const [picking, setPicking] = useState(false);
  const selection = useRef<AbortController | null>(null);
  useEffect(() => {
    setPicking(false);
    return () => {
      selection.current?.abort();
      selection.current = null;
    };
  }, [targetId]);
  const previewUri = poster ?? fallbackUri;

  const pickFromLibrary = useCallback(async (): Promise<void> => {
    if (selection.current) {
      return;
    }

    const request = new AbortController();
    selection.current = request;
    setPicking(true);

    try {
      if (Platform.OS === 'web') {
        const uri = await pickPosterFile(request.signal);
        if (uri && !request.signal.aborted) setPoster(targetId, uri);
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
        exif: false,
      });

      if (result.canceled) {
        return;
      }

      const asset = result.assets[0];

      if (!asset) {
        return;
      }

      const parsedAsset = posterAssetSchema.safeParse({
        uri: asset.uri,
        mimeType: asset.mimeType,
        fileSize: asset.fileSize,
      });

      if (!parsedAsset.success || request.signal.aborted) {
        if (
          asset.uri.startsWith('blob:') &&
          typeof URL !== 'undefined' &&
          typeof URL.revokeObjectURL === 'function'
        ) {
          URL.revokeObjectURL(asset.uri);
        }

        if (request.signal.aborted || parsedAsset.success) return;
        notify(
          'Afiche no válido',
          parsedAsset.error.issues[0]?.message ??
            'Elige una imagen de hasta 5 MB en formato JPG, PNG o WebP.',
        );
        return;
      }

      setPoster(targetId, parsedAsset.data.uri);
    } catch (error) {
      if (request.signal.aborted) return;
      notify(
        'Galería no disponible',
        error instanceof Error && Platform.OS === 'web'
          ? error.message
          : 'No pudimos abrir tus fotos. Revisa los permisos de la galería e inténtalo de nuevo.',
      );
    } finally {
      if (selection.current === request) {
        selection.current = null;
        setPicking(false);
      }
    }
  }, [setPoster, targetId]);

  return (
    <View style={styles.container}>
      {showPreview ? (
        <View style={styles.previewWrapper}>
          <Image source={{ uri: previewUri }} style={styles.preview} resizeMode="cover" />
          <View style={styles.previewBadge}>
            <Text style={styles.previewBadgeText}>
              {poster ? 'Afiche local' : 'Afiche de la API'}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
          onPress={() => navigation.navigate('Camera', { targetId })}
          accessibilityRole="button"
          accessibilityLabel="Capturar el afiche con la cámara"
        >
          <Ionicons name="camera-outline" size={SIZES.iconSm} color={COLORS.accent} />
          <Text style={styles.actionText}>Cámara</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
          onPress={() => {
            void pickFromLibrary();
          }}
          disabled={picking}
          accessibilityRole="button"
          accessibilityLabel="Elegir el afiche desde la galería"
          accessibilityState={{ disabled: picking }}
        >
          {picking ? (
            <ActivityIndicator size="small" color={COLORS.accent} />
          ) : (
            <Ionicons name="images-outline" size={SIZES.iconSm} color={COLORS.accent} />
          )}
          <Text style={styles.actionText}>Galería</Text>
        </Pressable>

        {poster ? (
          <Pressable
            style={({ pressed }) => [
              styles.action,
              styles.actionDanger,
              pressed && styles.actionPressed,
            ]}
            onPress={() => removePoster(targetId)}
            accessibilityRole="button"
            accessibilityLabel="Quitar el afiche local"
          >
            <Ionicons name="trash-outline" size={SIZES.iconSm} color={COLORS.error} />
            <Text style={[styles.actionText, styles.actionTextDanger]}>Quitar</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.hint}>
        La foto vive en memoria y se pierde al recargar la página. No se envían metadatos EXIF.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  previewWrapper: {
    position: 'relative',
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  preview: {
    width: '100%',
    height: 180,
    backgroundColor: COLORS.borderLight,
  },
  previewBadge: {
    position: 'absolute',
    left: SPACING.sm,
    bottom: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.overlay,
    borderWidth: 1,
    borderColor: COLORS.accentDim,
  },
  previewBadgeText: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.accent,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.accent,
    backgroundColor: COLORS.surface,
  },
  actionDanger: {
    borderColor: COLORS.error,
  },
  actionPressed: {
    backgroundColor: COLORS.surfaceAlt,
    opacity: 0.85,
  },
  actionText: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.accent,
  },
  actionTextDanger: {
    color: COLORS.error,
  },
  hint: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textMuted,
    lineHeight: TYPOGRAPHY.lineHeight.base,
  },
});
// ===== SEMANA 11 · FIN =====
