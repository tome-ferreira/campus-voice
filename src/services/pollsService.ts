import type { Poll, PollSort } from '@/types';
import { ServiceError } from './errors';
import { getDb, persistDb, requireCurrentUser, simulateDelay } from './mockStore';

const toPoll = (stored: Poll, userId: string): Poll => ({
  ...structuredClone(stored),
  status: new Date(stored.closesAt).getTime() > Date.now() ? 'open' : 'closed',
  userOptionId: getDb().pollVotes[userId]?.[stored.id] ?? null,
});

const sorters: Record<PollSort, (a: Poll, b: Poll) => number> = {
  // abertas primeiro (a fechar mais cedo no topo), depois as fechadas mais recentes
  closingSoon: (a, b) => {
    if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
    return a.status === 'open' ? a.closesAt.localeCompare(b.closesAt) : b.closesAt.localeCompare(a.closesAt);
  },
  newest: (a, b) => b.openedAt.localeCompare(a.openedAt),
};

const findStored = (id: string) => {
  const stored = getDb().polls.find((p) => p.id === id);
  if (!stored) throw new ServiceError('NOT_FOUND', 'Esta votação não existe ou foi removida.');
  return stored;
};

/** Recalcula percentagens inteiras que somam 100 (método do maior resto). */
const toPercentages = (counts: number[]): number[] => {
  const total = counts.reduce((sum, n) => sum + n, 0);
  if (total === 0) return counts.map(() => 0);
  const raw = counts.map((n) => (n / total) * 100);
  const floored = raw.map(Math.floor);
  let remaining = 100 - floored.reduce((sum, n) => sum + n, 0);
  raw
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest)
    .forEach(({ index }) => {
      if (remaining > 0) {
        floored[index] += 1;
        remaining -= 1;
      }
    });
  return floored;
};

export const pollsService = {
  async list(sort: PollSort = 'closingSoon'): Promise<Poll[]> {
    await simulateDelay();
    const user = requireCurrentUser();
    return getDb()
      .polls.map((p) => toPoll(p, user.id))
      .sort(sorters[sort]);
  },

  async getById(id: string): Promise<Poll> {
    await simulateDelay();
    const user = requireCurrentUser();
    return toPoll(findStored(id), user.id);
  },

  /** Guarda (ou altera) o voto do utilizador. Devolve a votação com os resultados atualizados. */
  async submitVote(pollId: string, optionId: string): Promise<Poll> {
    await simulateDelay();
    const user = requireCurrentUser();
    const db = getDb();
    const stored = findStored(pollId);

    if (toPoll(stored, user.id).status === 'closed') {
      throw new ServiceError('POLL_CLOSED', 'Esta votação já fechou.');
    }
    if (!stored.options.some((o) => o.id === optionId)) {
      throw new ServiceError('NOT_FOUND', 'Esta opção não existe.');
    }

    const userVotes = (db.pollVotes[user.id] ??= {});
    const previous = userVotes[pollId];
    const total = db.pollTotals[pollId] ?? 0;
    const counts = stored.options.map((o) => {
      let count = Math.round((o.percentage / 100) * total);
      if (o.id === previous) count -= 1;
      if (o.id === optionId) count += 1;
      return Math.max(count, 0);
    });

    toPercentages(counts).forEach((percentage, i) => {
      stored.options[i].percentage = percentage;
    });
    db.pollTotals[pollId] = counts.reduce((sum, n) => sum + n, 0);
    userVotes[pollId] = optionId;

    persistDb();
    return toPoll(stored, user.id);
  },
};
