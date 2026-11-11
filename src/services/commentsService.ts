import type { CommentRecord } from '@/mocks';
import type { Comment } from '@/types';
import { ServiceError } from './errors';
import {
  createId,
  deleteCommentsCascade,
  getDb,
  getUserById,
  persistDb,
  requireAdmin,
  requireCurrentUser,
  requireRegularUser,
  simulateDelay,
} from './mockStore';

const toComment = (record: CommentRecord, replies: Comment[] = []): Comment => ({
  id: record.id,
  author: getUserById(record.authorId),
  body: record.body,
  createdAt: record.createdAt,
  replies,
});

/** Monta a árvore: comentários de topo dos mais recentes para os mais antigos, respostas por ordem cronológica. */
const buildTree = (records: CommentRecord[], parentId: string | null): Comment[] =>
  records
    .filter((r) => r.parentId === parentId)
    .sort((a, b) => (parentId ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt)))
    .map((r) => toComment(r, buildTree(records, r.id)));

const requireSuggestion = (suggestionId: string) => {
  const suggestion = getDb().suggestions.find((s) => s.id === suggestionId);
  if (!suggestion) throw new ServiceError('NOT_FOUND', 'Esta sugestão não existe ou foi removida.');
  return suggestion;
};

export const commentsService = {
  async listBySuggestion(suggestionId: string): Promise<Comment[]> {
    await simulateDelay();
    requireCurrentUser();
    requireSuggestion(suggestionId);
    return buildTree(
      getDb().comments.filter((c) => c.suggestionId === suggestionId),
      null,
    );
  },

  /** Cria um comentário de topo ou, com `parentId`, uma resposta. Rejeita se a sugestão já estiver aplicada. */
  async create(suggestionId: string, body: string, parentId?: string): Promise<Comment> {
    await simulateDelay();
    const author = requireRegularUser('A administração não comenta sugestões.');
    const db = getDb();
    if (requireSuggestion(suggestionId).status === 'applied') {
      throw new ServiceError('SUGGESTION_APPLIED', 'Esta sugestão já foi aplicada e não aceita comentários.');
    }
    if (parentId && !db.comments.some((c) => c.id === parentId && c.suggestionId === suggestionId)) {
      throw new ServiceError('NOT_FOUND', 'O comentário a que estás a responder já não existe.');
    }

    const record: CommentRecord = {
      id: createId('c'),
      suggestionId,
      parentId: parentId ?? null,
      authorId: author.id,
      body: body.trim(),
      createdAt: new Date().toISOString(),
    };
    db.comments.push(record);
    persistDb();
    return toComment(record);
  },

  /** Admin. Apaga o comentário e todas as respostas descendentes. O `commentCount` da sugestão é derivado. */
  async delete(id: string): Promise<void> {
    await simulateDelay();
    requireAdmin();
    if (!getDb().comments.some((c) => c.id === id)) {
      throw new ServiceError('NOT_FOUND', 'Este comentário já não existe.');
    }
    deleteCommentsCascade([id]);
    persistDb();
  },
};
