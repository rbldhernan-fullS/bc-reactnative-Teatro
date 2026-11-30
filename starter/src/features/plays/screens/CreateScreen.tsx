// ===== SEMANA 01 · INICIO =====
import React, { useEffect } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
// ===== SEMANA 01 · FIN =====
// ===== SEMANA 03 · INICIO =====
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
// ===== SEMANA 03 · FIN =====
// ===== SEMANA 06 · INICIO =====
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { PlayForm } from '../components/forms/PlayForm';
// ===== SEMANA 06 · FIN =====
// ===== SEMANA 05 · INICIO =====
import { useCreatePlay } from '../hooks/usePlays';
// ===== SEMANA 05 · FIN =====
// ===== SEMANA 12 · INICIO =====
import { useNotifications } from '../../../hooks/useNotifications';
import { logger } from '../../../utils/logger';
// ===== SEMANA 12 · FIN =====
// ===== SEMANA 06 · INICIO =====
import {
  DEFAULT_PLAY_IMAGE,
  createPlayDefaults,
  playSchema,
  toCreatePlayPayload,
  type PlayFormInput,
  type PlayFormValues,
} from '../schemas/playSchema';
// ===== SEMANA 06 · FIN =====
// ===== SEMANA 11 · INICIO =====
import { POSTER_DRAFT_ID, usePosterStore } from '../../../stores/posterStore';
// ===== SEMANA 11 · FIN =====
// ===== SEMANA 05 · INICIO =====
import { getApiErrorMessage } from '../../../services/http';
// ===== SEMANA 05 · FIN =====
// ===== SEMANA 06 · INICIO =====
import { COLORS, SPACING } from '../../../theme';
// ===== SEMANA 06 · FIN =====
// ===== SEMANA 05 · INICIO =====
import type { HomeStackParamList } from '../../../navigation/types';

type CreateNavProp = NativeStackNavigationProp<HomeStackParamList, 'Create'>;

export function CreateScreen(): React.JSX.Element {
  const navigation = useNavigation<CreateNavProp>();
  // ===== SEMANA 11 · INICIO =====
  const movePoster = usePosterStore((state) => state.movePoster);
  const clearDraft = usePosterStore((state) => state.clearDraft);
  // ===== SEMANA 11 · FIN =====

  // ===== SEMANA 06 · INICIO =====
  const { mutateAsync: createPlay, isPending, error: mutationError } = useCreatePlay();
  // ===== SEMANA 06 · FIN =====
  // ===== SEMANA 12 · INICIO =====
  const { scheduleCartelera } = useNotifications();
  // ===== SEMANA 12 · FIN =====

  // ===== SEMANA 11 · INICIO =====
  useEffect(() => () => clearDraft(), [clearDraft]);
  // ===== SEMANA 11 · FIN =====

  // ===== SEMANA 06 · INICIO =====
  const {
    control,
    trigger,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PlayFormInput, unknown, PlayFormValues>({
    resolver: zodResolver(playSchema),
    defaultValues: createPlayDefaults(),
    mode: 'onBlur',
  });
  // ===== SEMANA 06 · FIN =====

  async function onSubmit(values: PlayFormValues): Promise<void> {
    try {
      // ===== SEMANA 11 · INICIO =====
      const created = await createPlay(toCreatePlayPayload(values));
      movePoster(POSTER_DRAFT_ID, created.id);
      // ===== SEMANA 11 · FIN =====

      // ===== SEMANA 12 · INICIO =====
      await scheduleCartelera(created, 'created');
      // ===== SEMANA 12 · FIN =====

      // ===== SEMANA 06 · INICIO =====
      if (navigation.canGoBack()) navigation.goBack();
      else navigation.navigate('HomeList');
      // ===== SEMANA 06 · FIN =====
    } catch (error) {
      // El formulario ya muestra el error de la mutación; aquí solo se registra.
      logger.warn('No se pudo publicar la obra', error);
    }
  }

  // ===== SEMANA 06 · INICIO =====
  const submitting = isSubmitting || isPending;
  // ===== SEMANA 06 · FIN =====

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <PlayForm
          control={control}
          onHallChange={() => void trigger('availableSeats')}
          errors={errors}
          isSubmitting={submitting}
          submitLabel="Publicar obra"
          onSubmit={handleSubmit(onSubmit)}
          onCancel={() => navigation.goBack()}
          intro="Publica una nueva obra en la cartelera. Todos los campos se validan con Zod antes de enviarse a la API."
          posterTargetId={POSTER_DRAFT_ID}
          posterFallbackUri={DEFAULT_PLAY_IMAGE}
          serverError={mutationError ? getApiErrorMessage(mutationError) : undefined}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.base,
    paddingBottom: SPACING.xxxl,
  },
});
// ===== SEMANA 05 · FIN =====
