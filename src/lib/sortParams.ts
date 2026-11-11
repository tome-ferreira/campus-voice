import type { PollSort, SuggestionSort } from '@/types';

export const SUGGESTION_SORT_OPTIONS: Array<{ value: SuggestionSort; label: string }> = [
  { value: 'popular', label: 'Mais populares' },
  { value: 'recent', label: 'Mais recentes' },
];

export const POLL_SORT_OPTIONS: Array<{ value: PollSort; label: string }> = [
  { value: 'closingSoon', label: 'Próximas a fechar' },
  { value: 'newest', label: 'Mais novas' },
];

/** Lê `?sort=` da query string, validando contra as opções permitidas. */
export function parseSortParam<T extends string>(value: string | null, options: Array<{ value: T }>): T {
  return options.find((o) => o.value === value)?.value ?? options[0].value;
}
