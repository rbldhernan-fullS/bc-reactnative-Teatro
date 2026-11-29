// ===== SEMANA 01 · INICIO =====
import { useCallback } from 'react';
import { useStore } from 'zustand';
// ===== SEMANA 01 · FIN =====

// ===== SEMANA 12 · INICIO =====
import {
  scheduleCarteleraNotification,
  type NotificationPermissionState,
} from '../services/notifications';
import { useNotificationStore, type ReceivedNotification } from '../stores/notificationStore';
import { useAuthStore, selectAuthenticatedOwner } from '../stores/authStore';
import { legacyReminders, remindersFor } from '../stores/reminderStore';
import { cancelStoredReminder, scheduleStoredReminder } from '../services/showReminders';
import type { Item, ReminderKind, ScheduleOutcome, ShowReminder } from '../types';

export interface CancellationSummary {
  attempted: number;
  cancelled: number;
  pending: number;
}

const emptyReminders: Record<string, ShowReminder> = {};

export interface UseNotificationsResult {
  legacyCount: number;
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

  const owner = useAuthStore(selectAuthenticatedOwner);
  const account = owner === null ? null : remindersFor(owner);
  const reminders = useStore(account ?? legacyReminders, (state) =>
    account ? state.reminders : emptyReminders,
  );
  const legacyCount = useStore(legacyReminders, (state) => Object.keys(state.reminders).length);
  const scheduleReminder = (play: Item, kind: ReminderKind): Promise<ScheduleOutcome> =>
    owner === null
      ? Promise.resolve({ ok: false, reason: 'Inicia sesión para programar un recordatorio.' })
      : scheduleStoredReminder(owner, play, kind);
  const cancelReminder = (itemId: string) =>
    owner === null ? Promise.resolve(false) : cancelStoredReminder(owner, itemId);

  const scheduleCartelera = useCallback(
    (play: Item, change: 'created' | 'updated'): Promise<ScheduleOutcome> =>
      scheduleCarteleraNotification(play, change),
    [],
  );

  const cancelAllReminders = useCallback(async (): Promise<CancellationSummary> => {
    const itemIds = Object.keys(account?.getState().reminders ?? {});
    const results = await Promise.allSettled(
      itemIds.map((itemId) => owner !== null && cancelStoredReminder(owner, itemId)),
    );
    const cancelled = results.filter(
      (result) => result.status === 'fulfilled' && result.value,
    ).length;
    return { attempted: itemIds.length, cancelled, pending: itemIds.length - cancelled };
  }, [account, owner]);

  return {
    legacyCount,
    permission,
    canAskAgain,
    pushToken,
    projectId,
    isPhysicalDevice,
    isRegistering,
    error,
    lastReceived:
      lastReceived?.payload?.ownerId !== undefined && lastReceived.payload.ownerId !== owner
        ? null
        : lastReceived,
    reminders,
    refreshPermission,
    registerForPush,
    openSystemSettings,
    scheduleCartelera,
    scheduleReminder,
    cancelReminder,
    cancelAllReminders,
    clearError,
  };
}
// ===== SEMANA 12 · FIN =====
