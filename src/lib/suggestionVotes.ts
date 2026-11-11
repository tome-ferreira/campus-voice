import type { Suggestion, VoteValue } from '@/types';

const weight = (vote: VoteValue) => (vote === 'up' ? 1 : vote === 'down' ? -1 : 0);

/** Aplica localmente um voto a uma sugestão (para atualizações otimistas). */
export function applySuggestionVote<T extends Pick<Suggestion, 'score' | 'userVote'>>(suggestion: T, value: VoteValue): T {
  return {
    ...suggestion,
    score: suggestion.score - weight(suggestion.userVote) + weight(value),
    userVote: value,
  };
}

/** Substitui uma sugestão numa lista pelo resultado de `update`. */
export const updateSuggestionInList = (
  list: Suggestion[],
  id: string,
  update: (suggestion: Suggestion) => Suggestion,
) => list.map((s) => (s.id === id ? update(s) : s));
