import type { UserSummary } from './user';

/** Voto do utilizador atual numa sugestão. `null` = sem voto. */
export type VoteValue = 'up' | 'down' | null;

export type SuggestionSort = 'popular' | 'recent';

export type SuggestionStatus = 'open' | 'applied';

export type SuggestionStatusFilter = SuggestionStatus | 'all';

/** Sugestão pronta a mostrar, como a API a devolve. */
export interface Suggestion {
  id: string;
  title: string;
  body: string;
  author: UserSummary;
  status: SuggestionStatus;
  /** "Aberta" / "Aplicada" */
  statusLabel: string;
  /** ISO 8601 */
  createdAt: string;
  /** "Há 2 horas" */
  createdAtLabel: string;
  appliedAt: string | null;
  /** "Aplicada em 10/11/2026" */
  appliedAtLabel: string | null;
  score: number;
  scoreLabel: string;
  userVote: VoteValue;
  commentCount: number;
  /** "21 comentários" */
  commentCountLabel: string;
  canVote: boolean;
  canComment: boolean;
  canMarkApplied: boolean;
  canDelete: boolean;
  /** Porque não se pode votar (ex.: sugestão aplicada). */
  votesDisabledReason: string | null;
  /** Texto do modal de confirmação ao apagar (só administração). */
  deleteConfirmText: string | null;
}

export interface ListSuggestionsParams {
  sort?: SuggestionSort;
  status?: SuggestionStatusFilter;
}

export interface NewSuggestionInput {
  title: string;
  body: string;
}
