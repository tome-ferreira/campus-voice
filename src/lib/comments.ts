import type { Comment } from '@/types';

/** Conta comentários e respostas (todos os níveis). */
export const countComments = (comments: Comment[] = []): number =>
  comments.reduce((total, comment) => total + 1 + countComments(comment.replies), 0);

/** Procura um comentário (em qualquer nível). */
export function findCommentInTree(tree: Comment[], id: string): Comment | undefined {
  for (const comment of tree) {
    if (comment.id === id) return comment;
    const found = findCommentInTree(comment.replies, id);
    if (found) return found;
  }
  return undefined;
}

/** Acrescenta um comentário: no topo da lista ou como última resposta de `parentId`. */
export function addCommentToTree(tree: Comment[], comment: Comment, parentId?: string): Comment[] {
  if (!parentId) return [comment, ...tree];
  return tree.map((c) =>
    c.id === parentId
      ? { ...c, replies: [...c.replies, comment] }
      : { ...c, replies: addCommentToTree(c.replies, comment, parentId) },
  );
}

/** Substitui o comentário `id` (ex.: o temporário pelo que veio do servidor). */
export function replaceCommentInTree(tree: Comment[], id: string, next: Comment): Comment[] {
  return tree.map((c) => (c.id === id ? next : { ...c, replies: replaceCommentInTree(c.replies, id, next) }));
}

/** Remove o comentário `id` com as suas respostas (rollback ou moderação). */
export function removeCommentFromTree(tree: Comment[], id: string): Comment[] {
  return tree.filter((c) => c.id !== id).map((c) => ({ ...c, replies: removeCommentFromTree(c.replies, id) }));
}
