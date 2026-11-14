'use client';

import { useCallback, useState } from 'react';
import { getErrorMessage, suggestionsService } from '@/services';
import type { Suggestion, VoteValue } from '@/types';

/**
 * Votos em sugestões: envia o voto e substitui a sugestão pela que a API devolve (score e voto atualizados).
 * @param replaceSuggestion põe a sugestão devolvida no estado da página
 */
export function useSuggestionVoting(replaceSuggestion: (saved: Suggestion) => void) {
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
    if (pendingIds.has(id)) return;
    setPending(id, true);
    try {
      replaceSuggestion(await suggestionsService.vote(id, value));
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível guardar o teu voto. Tenta novamente.'));
    } finally {
      setPending(id, false);
    }
  };

  const clearError = useCallback(() => setError(null), []);

  return { vote, pendingIds, error, clearError };
}

/** Substitui uma sugestão numa lista pela versão devolvida pela API. */
export const replaceInList = (list: Suggestion[], saved: Suggestion) =>
  list.map((s) => (s.id === saved.id ? saved : s));
