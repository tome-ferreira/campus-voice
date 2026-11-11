import type { ConfirmEmailInput, LoginInput, RegisterInput, User, UserRole } from '@/types';
import { ServiceError } from './errors';
import { SESSION_CHANGE_EVENT, createId, findCurrentAccount, getDb, persistDb, session, simulateDelay } from './mockStore';

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const authService = {
  async login({ email, password }: LoginInput): Promise<User> {
    await simulateDelay();
    const account = getDb().accounts.find((a) => a.user.email === normalizeEmail(email));
    if (!account || account.password !== password) {
      throw new ServiceError('INVALID_CREDENTIALS', 'Email ou password incorretos.');
    }
    if (!account.emailConfirmed) {
      session.setPendingEmail(account.user.email);
      throw new ServiceError('EMAIL_NOT_CONFIRMED', 'Tens de confirmar o teu email antes de entrar.');
    }
    session.setUserId(account.user.id);
    return structuredClone(account.user);
  },

  /** Cria a conta (por confirmar) e "envia" o código para o email. */
  async register(input: RegisterInput): Promise<{ email: string }> {
    await simulateDelay();
    const db = getDb();
    const email = normalizeEmail(input.email);
    if (db.accounts.some((a) => a.user.email === email)) {
      throw new ServiceError('EMAIL_TAKEN', 'Já existe uma conta com este email.');
    }
    const user: User = {
      id: createId('u'),
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email,
      role: 'user',
      isProtected: false,
    };
    db.accounts.push({ user, password: input.password, emailConfirmed: false });
    persistDb();
    session.setPendingEmail(email);
    return { email };
  },

  /**
   * Confirma o email e inicia sessão.
   * TODO: no mock qualquer código de 6 dígitos é aceite; o backend é que valida o código real.
   */
  async confirmEmail({ email, code }: ConfirmEmailInput): Promise<User> {
    await simulateDelay();
    if (!/^\d{6}$/.test(code)) {
      throw new ServiceError('INVALID_CODE', 'O código tem de ter 6 dígitos.');
    }
    const account = getDb().accounts.find((a) => a.user.email === normalizeEmail(email));
    if (!account) {
      throw new ServiceError('NOT_FOUND', 'Não encontrámos nenhuma conta associada a este email.');
    }
    account.emailConfirmed = true;
    persistDb();
    session.setPendingEmail(null);
    session.setUserId(account.user.id);
    return account.user;
  },

  async resendCode(email: string): Promise<void> {
    await simulateDelay();
    if (!getDb().accounts.some((a) => a.user.email === normalizeEmail(email))) {
      throw new ServiceError('NOT_FOUND', 'Não encontrámos nenhuma conta associada a este email.');
    }
  },

  /**
   * Pede a recuperação da password. Resolve sempre, exista ou não uma conta com este email,
   * para não revelar que emails estão registados.
   * TODO: falta o passo seguinte (link ou código + nova password), que ainda não tem mockup.
   * No backend este pedido envia o email com as instruções.
   */
  async requestPasswordReset(email: string): Promise<void> {
    await simulateDelay();
    if (!normalizeEmail(email)) throw new ServiceError('UNKNOWN', 'Indica o teu email.');
  },

  async logout(): Promise<void> {
    await simulateDelay(150);
    session.setUserId(null);
  },

  /** Síncrono: usado pelos guards de rota no cliente. */
  isAuthenticated(): boolean {
    return session.getUserId() !== null;
  },

  /**
   * Papel do utilizador com sessão iniciada (`null` sem sessão). Síncrono, para os guards de rota.
   * TODO: com o backend, o papel vem do token/cookie de sessão e os guards passam para o servidor.
   */
  getSessionRole(): UserRole | null {
    return findCurrentAccount()?.user.role ?? null;
  },

  /** Subscreve mudanças de sessão (login/logout, também noutros separadores). Devolve a função para cancelar. */
  onSessionChange(callback: () => void): () => void {
    window.addEventListener(SESSION_CHANGE_EVENT, callback);
    window.addEventListener('storage', callback);
    return () => {
      window.removeEventListener(SESSION_CHANGE_EVENT, callback);
      window.removeEventListener('storage', callback);
    };
  },

  /** Email da conta acabada de criar e ainda por confirmar. */
  getPendingEmail(): string | null {
    return session.getPendingEmail();
  },
};
