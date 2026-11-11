import type { Comment } from '@/types';
import { ServiceError } from './errors';
import { createId, getDb, persistDb, requireCurrentUser, simulateDelay } from './mockStore';

const findComment = (comments: Comment[], id: string): Comment | undefined => {
  for (const comment of comments) {
    if (comment.id === id) return comment;
    const found = findComment(comment.replies, id);
    if (found) return found;
  }
  return undefined;
};

export const commentsService = {
  async listBySuggestion(suggestionId: string): Promise<Comment[]> {
    await simulateDelay();
    requireCurrentUser();
    const db = getDb();
    if (!db.suggestions.some((s) => s.id === suggestionId)) {
      throw new ServiceError('NOT_FOUND', 'Esta sugestão não existe ou foi removida.');
    }
    return structuredClone(db.comments[suggestionId] ?? []);
  },

  /** Cria um comentário de topo ou, com `parentId`, uma resposta. */
  async create(suggestionId: string, body: string, parentId?: string): Promise<Comment> {
    await simulateDelay();
    const author = requireCurrentUser();
    const db = getDb();
    const thread = (db.comments[suggestionId] ??= []);

    const comment: Comment = {
      id: createId('c'),
      author,
      body: body.trim(),
      createdAt: new Date().toISOString(),
      replies: [],
    };

    if (parentId) {
      const parent = findComment(thread, parentId);
      if (!parent) throw new ServiceError('NOT_FOUND', 'O comentário a que estás a responder já não existe.');
      parent.replies.push(comment);
    } else {
      thread.unshift(comment);
    }

    persistDb();
    return structuredClone(comment);
  },
};
