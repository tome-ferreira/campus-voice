/**
 * Sessão no browser: só o token e o utilizador devolvido pela API (login ou `/auth/me`).
 * Guardada em `localStorage` para sobreviver a um refresh.
 */
import type { CurrentUser, UserRole } from '@/types';

const TOKEN_KEY = 'campusvoice.token';
const USER_KEY = 'campusvoice.user';
const SESSION_CHANGE_EVENT = 'campusvoice:session-change';

const isBrowser = () => typeof window !== 'undefined';

const read = (key: string): string | null => {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string | null) => {
  if (!isBrowser()) return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // armazenamento indisponível (modo privado, etc.)
  }
};

const notify = () => {
  if (isBrowser()) window.dispatchEvent(new Event(SESSION_CHANGE_EVENT));
};

const parseUser = (raw: string | null): CurrentUser | null => {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CurrentUser;
  } catch {
    return null;
  }
};

export const session = {
  getToken: () => read(TOKEN_KEY),

  getUser: () => parseUser(read(USER_KEY)),

  /** Papel do utilizador com sessão (`null` = sem sessão). Só decide a área da app. */
  getRole(): UserRole | null {
    return read(TOKEN_KEY) ? (parseUser(read(USER_KEY))?.role ?? null) : null;
  },

  start(token: string, user: CurrentUser) {
    write(TOKEN_KEY, token);
    write(USER_KEY, JSON.stringify(user));
    notify();
  },

  setUser(user: CurrentUser) {
    write(USER_KEY, JSON.stringify(user));
    notify();
  },

  clear() {
    write(TOKEN_KEY, null);
    write(USER_KEY, null);
    notify();
  },

  /** Subscreve mudanças de sessão (também noutros separadores). Devolve a função para cancelar. */
  subscribe(callback: () => void): () => void {
    window.addEventListener(SESSION_CHANGE_EVENT, callback);
    window.addEventListener('storage', callback);
    return () => {
      window.removeEventListener(SESSION_CHANGE_EVENT, callback);
      window.removeEventListener('storage', callback);
    };
  },
};
