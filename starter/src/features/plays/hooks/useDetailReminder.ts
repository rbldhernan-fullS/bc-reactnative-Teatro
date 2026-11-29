// ===== SEMANA 12 · INICIO =====
import { getSessionVersion } from '../../../services/authApi';
import { useState } from 'react';

import { useNotifications } from '../../../hooks/useNotifications';
import { usePreferences } from '../../../hooks/usePreferences';
import { notify, notifyError } from '../../../platform/notify';
import { formatScheduleDate } from '../../../services/notifications';
import type { Item, ShowReminder } from '../../../types';

export interface DetailReminderState {
  reminder: ShowReminder | undefined;
  remindersEnabled: boolean;
  isScheduling: boolean;
  schedule: () => Promise<void>;
  scheduleDemo: () => Promise<void>;
  cancel: () => Promise<void>;
}

/**
 * Estado y acciones del recordatorio de una obra.
 *
 * La ficha usa estas acciones para programar y cancelar avisos a petición del socio.
 */
export function useDetailReminder(play: Item | undefined): DetailReminderState {
  const { reminders, scheduleReminder, cancelReminder } = useNotifications();
  const { remindersEnabled } = usePreferences();
  const [isScheduling, setIsScheduling] = useState(false);

  const reminder = play ? reminders[play.id] : undefined;

  async function schedule(): Promise<void> {
    if (!play) {
      return;
    }

    setIsScheduling(true);

    try {
      const version = getSessionVersion();
      const outcome = await scheduleReminder(play, 'show');

      if (version !== getSessionVersion()) return;
      if (outcome.ok) {
        notify(
          'Recordatorio programado',
          `Te avisaremos el ${formatScheduleDate(outcome.scheduledAt)}, 2 horas antes de "${play.name}".`,
        );
        return;
      }

      notifyError('No se pudo programar', outcome.reason);
    } finally {
      setIsScheduling(false);
    }
  }

  async function scheduleDemo(): Promise<void> {
    if (!play) {
      return;
    }

    setIsScheduling(true);

    try {
      const version = getSessionVersion();
      const outcome = await scheduleReminder(play, 'demo');

      if (version !== getSessionVersion()) return;
      if (outcome.ok) {
        notify(
          'Prueba programada',
          `El aviso de "${play.name}" llegará en 10 segundos. Mantén la app abierta para verlo en primer plano.`,
        );
        return;
      }

      notifyError('No se pudo programar la prueba', outcome.reason);
    } finally {
      setIsScheduling(false);
    }
  }

  async function cancel(): Promise<void> {
    if (!play) {
      return;
    }

    const version = getSessionVersion();
    const cancelled = await cancelReminder(play.id);
    if (version !== getSessionVersion()) return;

    if (cancelled) {
      notify('Recordatorio cancelado', `Ya no recibirás el aviso de "${play.name}".`);
      return;
    }

    notifyError(
      'No se pudo cancelar el recordatorio',
      'El aviso sigue programado en el sistema. Inténtalo de nuevo desde el detalle de la obra.',
    );
  }

  return {
    reminder,
    remindersEnabled,
    isScheduling,
    schedule,
    scheduleDemo,
    cancel,
  };
}
// ===== SEMANA 12 · FIN =====
