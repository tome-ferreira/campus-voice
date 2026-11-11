const LOCALE = 'pt-PT';

const relativeFormatter = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'always' });
const dateFormatter = new Intl.DateTimeFormat(LOCALE, { day: '2-digit', month: '2-digit', year: 'numeric' });

const UNITS: Array<{ unit: Intl.RelativeTimeFormatUnit; seconds: number }> = [
  { unit: 'year', seconds: 60 * 60 * 24 * 365 },
  { unit: 'month', seconds: 60 * 60 * 24 * 30 },
  { unit: 'week', seconds: 60 * 60 * 24 * 7 },
  { unit: 'day', seconds: 60 * 60 * 24 },
  { unit: 'hour', seconds: 60 * 60 },
  { unit: 'minute', seconds: 60 },
];

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1);

/**
 * Converte uma data ISO em texto relativo: "Há 15 minutos", "Há 2 horas", "Há 1 dia".
 * Menos de um minuto → "Agora mesmo".
 */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const diffSeconds = (new Date(iso).getTime() - now.getTime()) / 1000;
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return 'Agora mesmo';

  const { unit, seconds } = UNITS.find((u) => abs >= u.seconds) ?? UNITS[UNITS.length - 1];
  const value = Math.trunc(diffSeconds / seconds);
  return capitalize(relativeFormatter.format(value, unit));
}

/** "10/10/2026" */
export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}
