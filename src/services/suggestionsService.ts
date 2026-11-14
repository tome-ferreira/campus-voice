import type { ListSuggestionsParams, NewSuggestionInput, Suggestion, VoteValue } from '@/types';
import { api } from './apiClient';

export const suggestionsService = {
  list: ({ sort, status }: ListSuggestionsParams = {}) => api.get<Suggestion[]>('/suggestions', { sort, status }),

  getById: (id: string) => api.get<Suggestion>(`/suggestions/${id}`),

  create: (input: NewSuggestionInput) => api.post<Suggestion>('/suggestions', input),

  /** `null` remove o voto. Devolve a sugestão com o score atualizado. */
  vote: (id: string, value: VoteValue) => api.post<Suggestion>(`/suggestions/${id}/vote`, { value }),

  /** Admin. Apaga a sugestão com os comentários e votos. */
  delete: (id: string) => api.delete<void>(`/suggestions/${id}`),

  /** Admin. */
  markApplied: (id: string) => api.post<Suggestion>(`/suggestions/${id}/apply`),
};
