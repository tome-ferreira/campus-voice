import type { CurrentUser, LoginInput, LoginResponse, RegisterInput, UserRole } from '@/types';
import { api } from './apiClient';
import { session } from './session';

export const authService = {
  /** Inicia sessão e guarda o token e o utilizador. */
  async login(input: LoginInput): Promise<CurrentUser> {
    const { token, user } = await api.post<LoginResponse>('/auth/login', input);
    session.start(token, user);
    return user;
  },

  async logout(): Promise<void> {
    try {
      await api.post<void>('/auth/logout');
    } finally {
      session.clear();
    }
  },

  // TODO: a API responde 501 (ainda não implementados); os ecrãs mostram a mensagem devolvida.
  register: (input: RegisterInput) => api.post<void>('/auth/register', input),
  confirmEmail: (code: string) => api.post<void>('/auth/confirm-email', { code }),
  resendCode: () => api.post<void>('/auth/resend-code'),
  requestPasswordReset: (email: string) => api.post<void>('/auth/forgot-password', { email }),

  /** Papel da sessão atual (`null` = sem sessão). Síncrono, para os guards de rota. */
  getSessionRole(): UserRole | null {
    return session.getRole();
  },

  onSessionChange(callback: () => void): () => void {
    return session.subscribe(callback);
  },
};
