import type { CommentThread } from '@/types';
import { api } from './apiClient';

export const commentsService = {
  listBySuggestion: (suggestionId: string) => api.get<CommentThread>(`/suggestions/${suggestionId}/comments`),

  /** Comentário de topo ou, com `parentId`, uma resposta. Devolve a secção de comentários atualizada. */
  create: (suggestionId: string, body: string, parentId?: string) =>
    api.post<CommentThread & { commentId: string }>(`/suggestions/${suggestionId}/comments`, { body, parentId }),

  /** Admin. Apaga o comentário e as respostas. Devolve a secção de comentários atualizada. */
  delete: (id: string) => api.delete<CommentThread>(`/comments/${id}`),
};
