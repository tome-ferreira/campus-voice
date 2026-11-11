import type { Comment, NewSuggestionInput, Suggestion, SuggestionSort, VoteValue } from '@/types';
import { ServiceError } from './errors';
import { createId, getDb, persistDb, requireCurrentUser, simulateDelay } from './mockStore';

const countComments = (comments: Comment[] = []): number =>
  comments.reduce((total, comment) => total + 1 + countComments(comment.replies), 0);

/** Junta à sugestão guardada os dados que dependem do utilizador atual e dos comentários. */
const toSuggestion = (stored: Suggestion, userId: string): Suggestion => {
  const db = getDb();
  return {
    ...structuredClone(stored),
    commentCount: countComments(db.comments[stored.id]),
    userVote: db.suggestionVotes[userId]?.[stored.id] ?? null,
  };
};

const voteWeight = (vote: VoteValue) => (vote === 'up' ? 1 : vote === 'down' ? -1 : 0);

const sorters: Record<SuggestionSort, (a: Suggestion, b: Suggestion) => number> = {
  popular: (a, b) => b.score - a.score || b.createdAt.localeCompare(a.createdAt),
  recent: (a, b) => b.createdAt.localeCompare(a.createdAt),
};

const findStored = (id: string) => {
  const stored = getDb().suggestions.find((s) => s.id === id);
  if (!stored) throw new ServiceError('NOT_FOUND', 'Esta sugestão não existe ou foi removida.');
  return stored;
};

export const suggestionsService = {
  async list(sort: SuggestionSort = 'popular'): Promise<Suggestion[]> {
    await simulateDelay();
    const user = requireCurrentUser();
    return getDb()
      .suggestions.map((s) => toSuggestion(s, user.id))
      .sort(sorters[sort]);
  },

  async listByAuthor(authorId: string): Promise<Suggestion[]> {
    await simulateDelay();
    const user = requireCurrentUser();
    return getDb()
      .suggestions.filter((s) => s.author.id === authorId)
      .map((s) => toSuggestion(s, user.id))
      .sort(sorters.recent);
  },

  async getById(id: string): Promise<Suggestion> {
    await simulateDelay();
    const user = requireCurrentUser();
    return toSuggestion(findStored(id), user.id);
  },

  async create(input: NewSuggestionInput): Promise<Suggestion> {
    await simulateDelay();
    const user = requireCurrentUser();
    const suggestion: Suggestion = {
      id: createId('s'),
      title: input.title.trim(),
      body: input.body.trim(),
      author: user,
      createdAt: new Date().toISOString(),
      score: 0,
      commentCount: 0,
      userVote: null,
    };
    getDb().suggestions.push(suggestion);
    persistDb();
    return toSuggestion(suggestion, user.id);
  },

  /** Define o voto do utilizador (`null` remove-o). Devolve a sugestão atualizada. */
  async vote(id: string, value: VoteValue): Promise<Suggestion> {
    await simulateDelay();
    const user = requireCurrentUser();
    const db = getDb();
    const stored = findStored(id);
    const userVotes = (db.suggestionVotes[user.id] ??= {});
    const previous = userVotes[id] ?? null;

    stored.score += voteWeight(value) - voteWeight(previous);
    if (value) userVotes[id] = value;
    else delete userVotes[id];

    persistDb();
    return toSuggestion(stored, user.id);
  },
};
