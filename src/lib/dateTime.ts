/**
 * Conversões para `<input type="datetime-local">`, que trabalha com "AAAA-MM-DDTHH:mm" na hora local do browser.
 * A API recebe e devolve ISO strings (UTC); as regras sobre as datas são todas da API.
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** `Date` → "2026-11-11T14:30" (hora local). */
export function toDateTimeLocalValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "2026-11-11T14:30" (hora local) → ISO 8601. Vazio ou inválido → `''` (a API responde com o erro do campo). */
export function fromDateTimeLocalValue(value: string): string {
  const date = new Date(value);
  return value && !Number.isNaN(date.getTime()) ? date.toISOString() : '';
}
