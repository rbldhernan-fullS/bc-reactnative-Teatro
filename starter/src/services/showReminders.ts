// ===== SEMANA 12 · INICIO =====
import { cancelScheduledNotification, scheduleShowReminder } from './notifications';
import { useReminderStore } from '../stores/reminderStore';
import type { Item, ReminderKind, ScheduleOutcome } from '../types';

// Si se borra mientras el sistema programa un aviso, esperar a que se conozca su ID.
const pending = new Map<string, Promise<unknown>>();
function withReminderLock<T>(itemId: string, action: () => Promise<T>): Promise<T> {
  const previous = pending.get(itemId) ?? Promise.resolve();
  const next = previous.then(action, action);
  pending.set(itemId, next);
  return next.finally(() => {
    if (pending.get(itemId) === next) pending.delete(itemId);
  });
}

export function scheduleStoredReminder(play: Item, kind: ReminderKind): Promise<ScheduleOutcome> {
  return withReminderLock(play.id, async () => {
    const previous = useReminderStore.getState().reminders[play.id];
    const outcome = await scheduleShowReminder(play, kind);

    if (outcome.ok) {
      const previousIds = previous
        ? [previous.notificationId, ...(previous.previousNotificationIds ?? [])].filter(
            (id) => id !== outcome.notificationId,
          )
        : [];
      const reminder = {
        itemId: play.id,
        playName: play.name,
        notificationId: outcome.notificationId,
        scheduledAt: outcome.scheduledAt,
        kind,
        previousNotificationIds: previousIds,
      };
      const store = useReminderStore.getState();
      store.saveReminder(reminder);
      if (previousIds.length) {
        const pendingIds = await cancelNotifications(previousIds);
        if (useReminderStore.getState().reminders[play.id] === reminder) {
          store.saveReminder({ ...reminder, previousNotificationIds: pendingIds });
        }
      }
    }

    return outcome;
  });
}

async function cancelNotifications(ids: string[]): Promise<string[]> {
  const results = await Promise.all(ids.map(cancelScheduledNotification));
  return ids.filter((_, index) => !results[index]);
}

export function cancelStoredReminder(itemId: string, afterDeletion = false): Promise<boolean> {
  return withReminderLock(itemId, async () => {
    const store = useReminderStore.getState();
    const reminder = store.reminders[itemId];
    if (!reminder) return true;

    if (afterDeletion) store.saveReminder({ ...reminder, pendingCancellation: true });
    const ids = [reminder.notificationId, ...(reminder.previousNotificationIds ?? [])];
    const pendingIds = await cancelNotifications(ids);
    if (!pendingIds.length) store.removeReminder(itemId);
    else
      store.saveReminder({
        ...reminder,
        pendingCancellation: afterDeletion || reminder.pendingCancellation,
        notificationId: pendingIds[0],
        previousNotificationIds: pendingIds.slice(1),
      });
    return pendingIds.length === 0;
  });
}

// ===== SEMANA 12 · FIN =====
