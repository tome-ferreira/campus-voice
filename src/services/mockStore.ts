/**
 * "Base de dados" em memória usada pelos services enquanto não há backend.
 * É inicializada a partir de `src/mocks/` e persistida em `localStorage`
 * para que o estado sobreviva a um refresh. Quando o backend existir,
 * este ficheiro deixa de ser usado.
 */
import { DEMO_USER_ID, mockComments, mockPasswords, mockPollTotals, mockPolls, mockSuggestions, mockUsers } from '@/mocks';
import type { Comment, Poll, Suggestion, User } from '@/types';
import { ServiceError } from './errors';

const DB_KEY = 'campusvoice.db.v1';
const SESSION_KEY = 'campusvoice.session';
const PENDING_EMAIL_KEY = 'campusvoice.pendingEmail';

export const MOCK_DELAY_MS = 300;

interface AccountRecord {
  user: User;
  password: string;
  emailConfirmed: boolean;
}

interface MockDb {
  accounts: AccountRecord[];
  suggestions: Suggestion[];
  comments: Record<string, Comment[]>;
  polls: Poll[];
  pollTotals: Record<string, number>;
  /** Votos por utilizador: `userId -> suggestionId -> 'up' | 'down'` */
  suggestionVotes: Record<string, Record<string, 'up' | 'down'>>;
  /** Votos por utilizador: `userId -> pollId -> optionId` */
  pollVotes: Record<string, Record<string, string>>;
}

const createInitialDb = (): MockDb => {
  const suggestionVotes: MockDb['suggestionVotes'] = { [DEMO_USER_ID]: {} };
  for (const s of mockSuggestions) {
    if (s.userVote) suggestionVotes[DEMO_USER_ID][s.id] = s.userVote;
  }
  const pollVotes: MockDb['pollVotes'] = { [DEMO_USER_ID]: {} };
  for (const p of mockPolls) {
    if (p.userOptionId) pollVotes[DEMO_USER_ID][p.id] = p.userOptionId;
  }

  return structuredClone({
    accounts: mockUsers.map((user) => ({ user, password: mockPasswords[user.email], emailConfirmed: true })),
    suggestions: mockSuggestions,
    comments: mockComments,
    polls: mockPolls,
    pollTotals: mockPollTotals,
    suggestionVotes,
    pollVotes,
  });
};

const isBrowser = () => typeof window !== 'undefined';

const safeStorage = {
  get(key: string): string | null {
    if (!isBrowser()) return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string | null) {
    if (!isBrowser()) return;
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch {
      // armazenamento indisponível (modo privado, etc.): fica só em memória
    }
  },
};

let db: MockDb | null = null;

export const getDb = (): MockDb => {
  if (db) return db;
  const stored = safeStorage.get(DB_KEY);
  if (stored) {
    try {
      db = JSON.parse(stored) as MockDb;
      return db;
    } catch {
      // dados corrompidos: recomeça a partir dos mocks
    }
  }
  db = createInitialDb();
  return db;
};

export const persistDb = () => {
  if (db) safeStorage.set(DB_KEY, JSON.stringify(db));
};

export const simulateDelay = (ms = MOCK_DELAY_MS) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const createId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/* ---------- Sessão ---------- */

export const SESSION_CHANGE_EVENT = 'campusvoice:session-change';

export const session = {
  getUserId: () => safeStorage.get(SESSION_KEY),
  setUserId: (id: string | null) => {
    safeStorage.set(SESSION_KEY, id);
    if (isBrowser()) window.dispatchEvent(new Event(SESSION_CHANGE_EVENT));
  },
  getPendingEmail: () => safeStorage.get(PENDING_EMAIL_KEY),
  setPendingEmail: (email: string | null) => safeStorage.set(PENDING_EMAIL_KEY, email),
};

/** Devolve a conta com sessão iniciada ou lança `UNAUTHENTICATED`. */
export const requireCurrentAccount = (): AccountRecord => {
  const userId = session.getUserId();
  const account = userId ? getDb().accounts.find((a) => a.user.id === userId) : undefined;
  if (!account) {
    session.setUserId(null);
    throw new ServiceError('UNAUTHENTICATED', 'A tua sessão terminou. Inicia sessão novamente.');
  }
  return account;
};

/** Devolve o utilizador com sessão iniciada ou lança `UNAUTHENTICATED`. */
export const requireCurrentUser = (): User => requireCurrentAccount().user;
