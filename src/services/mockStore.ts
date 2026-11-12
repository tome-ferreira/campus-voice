/**
 * "Base de dados" em memória usada pelos services enquanto não há backend.
 * É inicializada a partir de `src/mocks/` e persistida em `localStorage`
 * para que o estado sobreviva a um refresh. Quando o backend existir,
 * este ficheiro deixa de ser usado.
 */
import {
  mockComments,
  mockPasswords,
  mockPollVotes,
  mockPolls,
  mockSuggestionVotes,
  mockSuggestions,
  mockUsers,
  type CommentRecord,
  type PollRecord,
  type SuggestionRecord,
} from '@/mocks';
import type { PollVote, SuggestionVote, User } from '@/types';
import { ForbiddenError, ServiceError } from './errors';

// v2: registos normalizados + papéis. Dados guardados com a versão anterior são descartados.
const DB_KEY = 'campusvoice.db.v2';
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
  suggestions: SuggestionRecord[];
  comments: CommentRecord[];
  polls: PollRecord[];
  suggestionVotes: SuggestionVote[];
  /** Votos secretos: nunca saem desta camada, só as contagens. */
  pollVotes: PollVote[];
}

const createInitialDb = (): MockDb =>
  structuredClone({
    accounts: mockUsers.map((user) => ({ user, password: mockPasswords[user.email], emailConfirmed: true })),
    suggestions: mockSuggestions,
    comments: mockComments,
    polls: mockPolls,
    suggestionVotes: mockSuggestionVotes,
    pollVotes: mockPollVotes,
  });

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

/** Conta com sessão iniciada, sem efeitos secundários (`null` se não houver). Usado pelos guards. */
export const findCurrentAccount = (): AccountRecord | null => {
  const userId = session.getUserId();
  return (userId && getDb().accounts.find((a) => a.user.id === userId)) || null;
};

/** Devolve a conta com sessão iniciada ou lança `UNAUTHENTICATED`. */
export const requireCurrentAccount = (): AccountRecord => {
  const account = findCurrentAccount();
  if (!account) {
    session.setUserId(null);
    throw new ServiceError('UNAUTHENTICATED', 'A tua sessão terminou. Inicia sessão novamente.');
  }
  return account;
};

/** Devolve o utilizador com sessão iniciada ou lança `UNAUTHENTICATED`. */
export const requireCurrentUser = (): User => requireCurrentAccount().user;

/** Só administradores. Lança `ForbiddenError` caso contrário (como o backend fará com um 403). */
export const requireAdmin = (): User => {
  const user = requireCurrentUser();
  if (user.role !== 'admin') throw new ForbiddenError('Esta ação está reservada à administração.');
  return user;
};

/** Só utilizadores comuns: a administração modera, não publica, não vota nem comenta. */
export const requireRegularUser = (message: string): User => {
  const user = requireCurrentUser();
  if (user.role !== 'user') throw new ForbiddenError(message);
  return user;
};

/* ---------- Joins ---------- */

const REMOVED_USER: Omit<User, 'id'> = {
  firstName: 'Utilizador',
  lastName: 'removido',
  email: '',
  role: 'user',
  isProtected: false,
};

/** Autor de um registo. Com as cascatas não devia faltar, mas nunca rebenta a UI. */
export const getUserById = (id: string): User => {
  const account = getDb().accounts.find((a) => a.user.id === id);
  return structuredClone(account?.user ?? { id, ...REMOVED_USER });
};

/* ---------- Regras de cascata (as mesmas que o backend vai aplicar) ---------- */

/** Ids do comentário e de todas as respostas descendentes (recursivamente). */
export const collectCommentSubtree = (commentId: string): Set<string> => {
  const ids = new Set([commentId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const comment of getDb().comments) {
      if (comment.parentId && ids.has(comment.parentId) && !ids.has(comment.id)) {
        ids.add(comment.id);
        grew = true;
      }
    }
  }
  return ids;
};

/** Apaga comentários e todas as suas respostas. Devolve quantos registos foram apagados. */
export const deleteCommentsCascade = (commentIds: Iterable<string>): number => {
  const database = getDb();
  const doomed = new Set<string>();
  for (const id of commentIds) collectCommentSubtree(id).forEach((c) => doomed.add(c));
  database.comments = database.comments.filter((c) => !doomed.has(c.id));
  return doomed.size;
};

/** Apaga a sugestão, todos os seus comentários (e respostas) e todos os seus votos. */
export const deleteSuggestionCascade = (suggestionId: string) => {
  const database = getDb();
  database.comments = database.comments.filter((c) => c.suggestionId !== suggestionId);
  database.suggestionVotes = database.suggestionVotes.filter((v) => v.suggestionId !== suggestionId);
  database.suggestions = database.suggestions.filter((s) => s.id !== suggestionId);
};

/**
 * Apaga o utilizador e: as suas sugestões (com a cascata acima), os seus comentários (com as respostas,
 * mesmo de outros utilizadores), os seus votos em sugestões e os seus votos em votações.
 */
export const deleteUserCascade = (userId: string) => {
  const database = getDb();
  database.suggestions.filter((s) => s.authorId === userId).forEach((s) => deleteSuggestionCascade(s.id));
  deleteCommentsCascade(database.comments.filter((c) => c.authorId === userId).map((c) => c.id));
  database.suggestionVotes = database.suggestionVotes.filter((v) => v.userId !== userId);
  database.pollVotes = database.pollVotes.filter((v) => v.userId !== userId);
  database.accounts = database.accounts.filter((a) => a.user.id !== userId);
};
