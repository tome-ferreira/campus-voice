import type { CreatePollInput, Poll, PollSort } from '@/types';
import { api } from './apiClient';

export const pollsService = {
  list: (sort?: PollSort) => api.get<Poll[]>('/polls', { sort }),

  getById: (id: string) => api.get<Poll>(`/polls/${id}`),

  /** Guarda (ou altera) o voto. Devolve a votação com os resultados. */
  submitVote: (pollId: string, optionId: string) => api.post<Poll>(`/polls/${pollId}/vote`, { optionId }),

  /** Admin. */
  create: (input: CreatePollInput) => api.post<Poll>('/polls', input),

  /** Admin. Fecha já a votação. */
  close: (id: string) => api.post<Poll>(`/polls/${id}/close`),

  /** Admin. Reabre até `closesAt` (ISO). */
  reopen: (id: string, closesAt: string) => api.post<Poll>(`/polls/${id}/reopen`, { closesAt }),
};
