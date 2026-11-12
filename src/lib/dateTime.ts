/**
 * Conversões para `<input type="datetime-local">`, que trabalha com "AAAA-MM-DDTHH:mm" na hora local.
 * Os services recebem e devolvem ISO strings (UTC).
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** `Date` → "2026-11-11T14:30" (hora local). */
export function toDateTimeLocalValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "2026-11-11T14:30" (hora local) → ISO 8601, ou `null` se estiver vazio ou inválido. */
export function fromDateTimeLocalValue(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** O valor (hora local) é uma data válida no futuro? */
export function isFutureDateTimeLocal(value: string, now: Date = new Date()): boolean {
  const iso = fromDateTimeLocalValue(value);
  return iso !== null && new Date(iso).getTime() > now.getTime();
}

/** A data ISO ainda não chegou? (ex.: votação agendada que ainda não abriu) */
export function isFutureIso(iso: string, now: Date = new Date()): boolean {
  return new Date(iso).getTime() > now.getTime();
}
