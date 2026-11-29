// ===== SEMANA 01 · INICIO =====
import { useCallback } from 'react';
// ===== SEMANA 01 · FIN =====

// ===== SEMANA 12 · INICIO =====
import {
  scheduleCarteleraNotification,
  type NotificationPermissionState,
} from '../services/notifications';
import { useNotificationStore, type ReceivedNotification } from '../stores/notificationStore';
import { useReminderStore } from '../stores/reminderStore';
import { cancelStoredReminder, scheduleStoredReminder } from '../services/showReminders';
import type { Item, ReminderKind, ScheduleOutcome, ShowReminder } from '../types';

export interface CancellationSummary {
  attempted: number;
  cancelled: number;
  pending: number;
}

export interface UseNotificationsResult {
  permission: NotificationPermissionState;
  canAskAgain: boolean;
  pushToken: string | null;
  projectId: string | null;
  isPhysicalDevice: boolean;
  isRegistering: boolean;
  error: string | null;
  lastReceived: ReceivedNotification | null;
  reminders: Record<string, ShowReminder>;

  refreshPermission: () => Promise<void>;

  registerForPush: () => Promise<{ token: string | null; error: string | null }>;

  openSystemSettings: () => Promise<void>;

  scheduleCartelera: (play: Item, change: 'created' | 'updated') => Promise<ScheduleOutcome>;

  scheduleReminder: (play: Item, kind: ReminderKind) => Promise<ScheduleOutcome>;

  cancelReminder: (itemId: string) => Promise<boolean>;

  cancelAllReminders: () => Promise<CancellationSummary>;

  clearError: () => void;
}

export function useNotifications(): UseNotificationsResult {
  const permission = useNotificationStore((state) => state.permission);
  const canAskAgain = useNotificationStore((state) => state.canAskAgain);
  const pushToken = useNotificationStore((state) => state.pushToken);
  const projectId = useNotificationStore((state) => state.projectId);
  const isPhysicalDevice = useNotificationStore((state) => state.isPhysicalDevice);
  const isRegistering = useNotificationStore((state) => state.isRegistering);
  const error = useNotificationStore((state) => state.error);
  const lastReceived = useNotificationStore((state) => state.lastReceived);
  const refreshPermission = useNotificationStore((state) => state.refreshPermission);
  const registerForPush = useNotificationStore((state) => state.registerForPush);
  const openSystemSettings = useNotificationStore((state) => state.openSystemSettings);
  const clearError = useNotificationStore((state) => state.clearError);

  const reminders = useReminderStore((state) => state.reminders);

  const scheduleCartelera = useCallback(
    (play: Item, change: 'created' | 'updated'): Promise<ScheduleOutcome> =>
      scheduleCarteleraNotification(play, change),
    [],
  );

  const cancelAllReminders = useCallback(async (): Promise<CancellationSummary> => {
    const itemIds = Object.keys(useReminderStore.getState().reminders);
    const results = await Promise.allSettled(itemIds.map((itemId) => cancelStoredReminder(itemId)));
    const cancelled = results.filter(
      (result) => result.status === 'fulfilled' && result.value,
    ).length;
    return { attempted: itemIds.length, cancelled, pending: itemIds.length - cancelled };
  }, []);

  return {
    permission,
    canAskAgain,
    pushToken,
    projectId,
    isPhysicalDevice,
    isRegistering,
    error,
    lastReceived,
    reminders,
    refreshPermission,
    registerForPush,
    openSystemSettings,
    scheduleCartelera,
    scheduleReminder: scheduleStoredReminder,
    cancelReminder: cancelStoredReminder,
    cancelAllReminders,
    clearError,
  };
}
// ===== SEMANA 12 · FIN =====
