import type { SuggestionRecord } from '@/mocks';
import type { ListSuggestionsParams, NewSuggestionInput, Suggestion, SuggestionSort, VoteValue } from '@/types';
import { ServiceError } from './errors';
import {
  createId,
  deleteSuggestionCascade,
  getDb,
  getUserById,
  persistDb,
  requireAdmin,
  requireCurrentUser,
  requireRegularUser,
  simulateDelay,
} from './mockStore';

/** Junta ao registo os dados derivados: autor, score (dos votos), nº de comentários e o voto do utilizador atual. */
const toSuggestion = (record: SuggestionRecord, viewerId: string): Suggestion => {
  const db = getDb();
  const { authorId, ...rest } = structuredClone(record);
  let score = 0;
  let userVote: VoteValue = null;
  for (const vote of db.suggestionVotes) {
    if (vote.suggestionId !== record.id) continue;
    score += vote.value === 'up' ? 1 : -1;
    if (vote.userId === viewerId) userVote = vote.value;
  }
  return {
    ...rest,
    author: getUserById(authorId),
    score,
    commentCount: db.comments.filter((c) => c.suggestionId === record.id).length,
    userVote,
  };
};

const sorters: Record<SuggestionSort, (a: Suggestion, b: Suggestion) => number> = {
  popular: (a, b) => b.score - a.score || b.createdAt.localeCompare(a.createdAt),
  recent: (a, b) => b.createdAt.localeCompare(a.createdAt),
};

const findRecord = (id: string) => {
  const record = getDb().suggestions.find((s) => s.id === id);
  if (!record) throw new ServiceError('NOT_FOUND', 'Esta sugestão não existe ou foi removida.');
  return record;
};

export const suggestionsService = {
  /** Lista as sugestões. `status` por omissão: `'all'` (a UI pede `'open'` por defeito). */
  async list({ sort = 'popular', status = 'all' }: ListSuggestionsParams = {}): Promise<Suggestion[]> {
    await simulateDelay();
    const user = requireCurrentUser();
    return getDb()
      .suggestions.filter((s) => status === 'all' || s.status === status)
      .map((s) => toSuggestion(s, user.id))
      .sort(sorters[sort]);
  },

  async listByAuthor(authorId: string): Promise<Suggestion[]> {
    await simulateDelay();
    const user = requireCurrentUser();
    return getDb()
      .suggestions.filter((s) => s.authorId === authorId)
      .map((s) => toSuggestion(s, user.id))
      .sort(sorters.recent);
  },

  async getById(id: string): Promise<Suggestion> {
    await simulateDelay();
    const user = requireCurrentUser();
    return toSuggestion(findRecord(id), user.id);
  },

  async create(input: NewSuggestionInput): Promise<Suggestion> {
    await simulateDelay();
    const user = requireRegularUser('A administração não publica sugestões.');
    const record: SuggestionRecord = {
      id: createId('s'),
      title: input.title.trim(),
      body: input.body.trim(),
      authorId: user.id,
      createdAt: new Date().toISOString(),
      status: 'open',
      appliedAt: null,
    };
    getDb().suggestions.push(record);
    persistDb();
    return toSuggestion(record, user.id);
  },

  /** Define o voto do utilizador (`null` remove-o). Rejeita se a sugestão já estiver aplicada. */
  async vote(id: string, value: VoteValue): Promise<Suggestion> {
    await simulateDelay();
    const user = requireRegularUser('A administração não vota em sugestões.');
    const db = getDb();
    const record = findRecord(id);
    if (record.status === 'applied') {
      throw new ServiceError('SUGGESTION_APPLIED', 'Esta sugestão já foi aplicada e não aceita votos.');
    }

    db.suggestionVotes = db.suggestionVotes.filter((v) => !(v.suggestionId === id && v.userId === user.id));
    if (value) db.suggestionVotes.push({ userId: user.id, suggestionId: id, value });

    persistDb();
    return toSuggestion(record, user.id);
  },

  /** Admin. Apaga a sugestão com todos os seus comentários (e respostas) e votos. */
  async delete(id: string): Promise<void> {
    await simulateDelay();
    requireAdmin();
    findRecord(id);
    deleteSuggestionCascade(id);
    persistDb();
  },

  /** Admin. Marca como aplicada: deixa de aceitar votos e comentários novos (os existentes mantêm-se). */
  async markApplied(id: string): Promise<Suggestion> {
    await simulateDelay();
    const admin = requireAdmin();
    const record = findRecord(id);
    if (record.status !== 'applied') {
      record.status = 'applied';
      record.appliedAt = new Date().toISOString();
      persistDb();
    }
    return toSuggestion(record, admin.id);
  },
};
