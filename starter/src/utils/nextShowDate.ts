// ===== SEMANA 05 · INICIO =====
const bogotaCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Bogota',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function nextShowDate(now = new Date()): string {
  const parts = bogotaCalendar.formatToParts(now);
  const field = (name: 'year' | 'month' | 'day') =>
    Number(parts.find((part) => part.type === name)?.value);
  const tomorrow = new Date(Date.UTC(field('year'), field('month') - 1, field('day') + 1));
  return tomorrow.toISOString().slice(0, 10);
}
// ===== SEMANA 05 · FIN =====
