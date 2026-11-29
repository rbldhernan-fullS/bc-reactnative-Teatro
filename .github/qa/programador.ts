// Adaptador exclusivo del ensayo. La primera cancelación falla y la segunda funciona.
export * from './notificationScheduler.base';
let attempts = 0;

export async function cancelScheduledNotificationAsync(id: string): Promise<void> {
  if (id !== 'ticket-ci') throw new Error('Identificador de ensayo inesperado');
  attempts += 1;
  if (attempts === 1) throw new Error('Cancelación de ensayo fallida');
}
