import type { AuthOptions, CurrentUser, LoginInput, LoginResponse, PasswordResetInput, PasswordResetResponse, RegisterInput, RegisterResponse, UserRole, VerifyPasswordResetInput } from '@/types';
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

  /** Confirmação de email e recuperação de password disponíveis neste servidor. */
  getOptions: () => api.get<AuthOptions>('/auth/options'),
  register: (input: RegisterInput) => api.post<RegisterResponse>('/auth/register', input),
  confirmEmail: (code: string) => api.post<void>('/auth/confirm-email', { code }),
  resendCode: (email: string) => api.post<void>('/auth/resend-code', { email }),
  requestPasswordReset: (email: string) => api.post<PasswordResetResponse>('/auth/forgot-password', { email }),
  verifyPasswordResetCode: (input: VerifyPasswordResetInput) => api.post<PasswordResetResponse>('/auth/verify-reset-code', input),
  resetPassword: (input: PasswordResetInput) => api.post<PasswordResetResponse>('/auth/reset-password', input),

  /** Papel da sessão atual (`null` = sem sessão). Síncrono, para os guards de rota. */
  getSessionRole(): UserRole | null {
    return session.getRole();
  },

  onSessionChange(callback: () => void): () => void {
    return session.subscribe(callback);
  },
};
