import { POLL_OPTIONS_MAX, POLL_OPTIONS_MIN } from '@/lib/validation';
import type { PollRecord } from '@/mocks';
import type { CreatePollInput, Poll, PollSort, User } from '@/types';
import { ServiceError } from './errors';
import {
  createId,
  getDb,
  persistDb,
  requireAdmin,
  requireCurrentUser,
  requireRegularUser,
  simulateDelay,
} from './mockStore';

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

const isClosed = (record: PollRecord) => Date.now() >= new Date(record.closesAt).getTime();

/**
 * Junta ao registo as contagens agregadas (derivadas dos `PollVote`) e o voto do próprio utilizador.
 * Voto secreto: nunca sai daqui quem votou em quê, nem para a administração.
 */
const toPoll = (record: PollRecord, viewer: User): Poll => {
  const votes = getDb().pollVotes.filter((v) => v.pollId === record.id);
  const counts = record.options.map((o) => votes.filter((v) => v.optionId === o.id).length);
  const percentages = toPercentages(counts);
  return {
    ...structuredClone(record),
    status: isClosed(record) ? 'closed' : 'open',
    options: record.options.map((o, i) => ({ ...o, voteCount: counts[i], percentage: percentages[i] })),
    totalVotes: votes.length,
    userOptionId: votes.find((v) => v.userId === viewer.id)?.optionId ?? null,
  };
};

/** Os utilizadores comuns só veem uma votação a partir da data de abertura; a administração vê todas. */
const isVisibleTo = (record: PollRecord, viewer: User) =>
  viewer.role === 'admin' || new Date(record.openedAt).getTime() <= Date.now();

const sorters: Record<PollSort, (a: Poll, b: Poll) => number> = {
  // abertas primeiro (a fechar mais cedo no topo), depois as fechadas mais recentes
  closingSoon: (a, b) => {
    if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
    return a.status === 'open' ? a.closesAt.localeCompare(b.closesAt) : b.closesAt.localeCompare(a.closesAt);
  },
  newest: (a, b) => b.openedAt.localeCompare(a.openedAt),
};

const findRecord = (id: string, viewer: User) => {
  const record = getDb().polls.find((p) => p.id === id);
  if (!record || !isVisibleTo(record, viewer)) {
    throw new ServiceError('NOT_FOUND', 'Esta votação não existe ou foi removida.');
  }
  return record;
};

const validationError = (message: string) => new ServiceError('VALIDATION', message);

const requireFutureDate = (iso: string, message: string) => {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time) || time <= Date.now()) throw validationError(message);
  return time;
};

export const pollsService = {
  async list(sort: PollSort = 'closingSoon'): Promise<Poll[]> {
    await simulateDelay();
    const user = requireCurrentUser();
    return getDb()
      .polls.filter((p) => isVisibleTo(p, user))
      .map((p) => toPoll(p, user))
      .sort(sorters[sort]);
  },

  /** Inclui `voteCount` por opção e `totalVotes` (só contagens agregadas). */
  async getById(id: string): Promise<Poll> {
    await simulateDelay();
    const user = requireCurrentUser();
    return toPoll(findRecord(id, user), user);
  },

  /** Guarda (ou altera) o voto do utilizador. Devolve a votação com os resultados atualizados. */
  async submitVote(pollId: string, optionId: string): Promise<Poll> {
    await simulateDelay();
    const user = requireRegularUser('A administração não vota.');
    const db = getDb();
    const record = findRecord(pollId, user);

    if (isClosed(record)) throw new ServiceError('POLL_CLOSED', 'Esta votação já fechou.');
    if (!record.options.some((o) => o.id === optionId)) {
      throw new ServiceError('NOT_FOUND', 'Esta opção não existe.');
    }

    db.pollVotes = db.pollVotes.filter((v) => !(v.pollId === pollId && v.userId === user.id));
    db.pollVotes.push({ userId: user.id, pollId, optionId });

    persistDb();
    return toPoll(record, user);
  },

  /** Admin. Cria uma votação. `closesAt` tem de ser depois de `openedAt` e no futuro; 2 a 10 opções distintas. */
  async create(input: CreatePollInput): Promise<Poll> {
    await simulateDelay();
    const admin = requireAdmin();

    const title = input.title.trim();
    if (!title) throw validationError('Indica um título.');
    const opensAt = new Date(input.openedAt).getTime();
    if (Number.isNaN(opensAt)) throw validationError('A data de abertura não é válida.');
    const closesAt = requireFutureDate(input.closesAt, 'A data de fecho tem de ser no futuro.');
    if (closesAt <= opensAt) throw validationError('A data de fecho tem de ser depois da data de abertura.');

    const labels = input.options.map((label) => label.trim());
    if (labels.length < POLL_OPTIONS_MIN || labels.length > POLL_OPTIONS_MAX) {
      throw validationError(`A votação tem de ter entre ${POLL_OPTIONS_MIN} e ${POLL_OPTIONS_MAX} opções.`);
    }
    if (labels.some((label) => !label)) throw validationError('Há opções vazias.');
    if (new Set(labels.map((l) => l.toLocaleLowerCase('pt-PT'))).size !== labels.length) {
      throw validationError('Há opções repetidas.');
    }

    const id = createId('p');
    const record: PollRecord = {
      id,
      title,
      description: input.description.trim(),
      openedAt: new Date(opensAt).toISOString(),
      closesAt: new Date(closesAt).toISOString(),
      options: labels.map((label, i) => ({ id: `${id}o${i + 1}`, label })),
    };
    getDb().polls.push(record);
    persistDb();
    return toPoll(record, admin);
  },

  /** Admin. Fecha já a votação (`closesAt` = agora). */
  async close(id: string): Promise<Poll> {
    await simulateDelay();
    const admin = requireAdmin();
    const record = findRecord(id, admin);
    if (isClosed(record)) throw new ServiceError('POLL_CLOSED', 'Esta votação já está fechada.');
    const now = new Date().toISOString();
    record.closesAt = now;
    if (record.openedAt > now) record.openedAt = now;
    persistDb();
    return toPoll(record, admin);
  },

  /** Admin. Reabre (ou prolonga) a votação até `closesAt`, que tem de ser no futuro. */
  async reopen(id: string, closesAt: string): Promise<Poll> {
    await simulateDelay();
    const admin = requireAdmin();
    const record = findRecord(id, admin);
    const time = requireFutureDate(closesAt, 'A nova data de fecho tem de ser no futuro.');
    record.closesAt = new Date(time).toISOString();
    persistDb();
    return toPoll(record, admin);
  },
};
