import type { UserSummary } from './user';

export interface Comment {
  id: string;
  author: UserSummary;
  body: string;
  /** ISO 8601 */
  createdAt: string;
  /** "Há 15 minutos" */
  createdAtLabel: string;
  canReply: boolean;
  canDelete: boolean;
  /** Texto do modal de confirmação ao apagar (só administração). */
  deleteConfirmText: string | null;
  replies: Comment[];
}

/** Secção de comentários de uma sugestão, já em árvore. As escritas devolvem-na atualizada. */
export interface CommentThread {
  suggestionId: string;
  commentCount: number;
  /** "21 comentários" */
  commentCountLabel: string;
  canComment: boolean;
  /** Nota no lugar do campo quando não se pode comentar. */
  closedNotice: string | null;
  comments: Comment[];
}
