import type { PollSort, SuggestionSort, SuggestionStatusFilter, UserRoleFilter } from '@/types';

export const SUGGESTION_SORT_OPTIONS: Array<{ value: SuggestionSort; label: string }> = [
  { value: 'popular', label: 'Mais populares' },
  { value: 'recent', label: 'Mais recentes' },
];

/** A primeira opção é o valor por defeito: "Em aberto". */
export const SUGGESTION_STATUS_OPTIONS: Array<{ value: SuggestionStatusFilter; label: string }> = [
  { value: 'open', label: 'Em aberto' },
  { value: 'applied', label: 'Aplicadas' },
  { value: 'all', label: 'Todas' },
];

export const POLL_SORT_OPTIONS: Array<{ value: PollSort; label: string }> = [
  { value: 'closingSoon', label: 'Próximas a fechar' },
  { value: 'newest', label: 'Mais novas' },
];

export const USER_ROLE_FILTER_OPTIONS: Array<{ value: UserRoleFilter; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'admin', label: 'Admins' },
  { value: 'user', label: 'Utilizadores' },
];

/** Lê um parâmetro da query string (`?sort=`, `?status=`), validando contra as opções; senão usa a primeira. */
export function parseOptionParam<T extends string>(value: string | null, options: Array<{ value: T }>): T {
  return options.find((o) => o.value === value)?.value ?? options[0].value;
}
