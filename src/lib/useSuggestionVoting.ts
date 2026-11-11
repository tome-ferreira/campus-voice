'use client';

import { useCallback, useState } from 'react';
import { getErrorMessage, suggestionsService } from '@/services';
import type { Suggestion, VoteValue } from '@/types';
import { applySuggestionVote } from './suggestionVotes';

type UpdateSuggestion = (id: string, update: (suggestion: Suggestion) => Suggestion) => void;

/**
 * Votos em sugestões com atualização otimista e rollback se o service falhar.
 * @param suggestions sugestões atualmente no ecrã (para saber o estado anterior)
 * @param updateSuggestion atualiza uma sugestão no estado da página
 */
export function useSuggestionVoting(suggestions: Suggestion[] | undefined, updateSuggestion: UpdateSuggestion) {
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const setPending = (id: string, pending: boolean) =>
    setPendingIds((current) => {
      const next = new Set(current);
      if (pending) next.add(id);
      else next.delete(id);
      return next;
    });

  const vote = async (id: string, value: VoteValue) => {
    const previous = suggestions?.find((s) => s.id === id);
    if (!previous || pendingIds.has(id)) return;

    updateSuggestion(id, (s) => applySuggestionVote(s, value));
    setPending(id, true);
    try {
      const saved = await suggestionsService.vote(id, value);
      updateSuggestion(id, (s) => ({ ...s, score: saved.score, userVote: saved.userVote }));
    } catch (err) {
      updateSuggestion(id, (s) => ({ ...s, score: previous.score, userVote: previous.userVote }));
      setError(getErrorMessage(err, 'Não foi possível guardar o teu voto. Tenta novamente.'));
    } finally {
      setPending(id, false);
    }
  };

  const clearError = useCallback(() => setError(null), []);

  return { vote, pendingIds, error, clearError };
}
