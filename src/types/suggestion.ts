import type { User } from './user';

/** Voto do utilizador atual numa sugestão. `null` = sem voto. */
export type VoteValue = 'up' | 'down' | null;

export type SuggestionSort = 'popular' | 'recent';

/** Uma sugestão aplicada já não aceita votos nem comentários novos. */
export type SuggestionStatus = 'open' | 'applied';

export type SuggestionStatusFilter = SuggestionStatus | 'all';

export interface Suggestion {
  id: string;
  title: string;
  body: string;
  author: User;
  /** ISO 8601 */
  createdAt: string;
  status: SuggestionStatus;
  /** ISO 8601, ou `null` enquanto estiver em aberto. */
  appliedAt: string | null;
  /** Derivado dos `SuggestionVote` (+1 / -1). */
  score: number;
  /** Derivado dos comentários (inclui respostas). */
  commentCount: number;
  userVote: VoteValue;
}

/** Voto de um utilizador numa sugestão (guardado por utilizador, para poder ser apagado em cascata). */
export interface SuggestionVote {
  userId: string;
  suggestionId: string;
  value: Exclude<VoteValue, null>;
}

export interface ListSuggestionsParams {
  sort?: SuggestionSort;
  status?: SuggestionStatusFilter;
}

export interface NewSuggestionInput {
  title: string;
  body: string;
}
