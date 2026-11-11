import type { User } from './user';

/** Voto do utilizador atual numa sugestão. `null` = sem voto. */
export type VoteValue = 'up' | 'down' | null;

export type SuggestionSort = 'popular' | 'recent';

export interface Suggestion {
  id: string;
  title: string;
  body: string;
  author: User;
  /** ISO 8601 */
  createdAt: string;
  score: number;
  commentCount: number;
  userVote: VoteValue;
}

export interface NewSuggestionInput {
  title: string;
  body: string;
}
