import type { ChangePasswordInput, ListUsersParams, Suggestion, UpdateProfileInput, User, UserRole } from '@/types';
import { ForbiddenError, InvalidCurrentPasswordError, ServiceError } from './errors';
import {
  deleteUserCascade,
  getDb,
  persistDb,
  requireAdmin,
  requireCurrentAccount,
  requireCurrentUser,
  simulateDelay,
} from './mockStore';
import { suggestionsService } from './suggestionsService';

/** Minúsculas e sem acentos, para a pesquisa ("joao" encontra "João"). */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-PT')
    .trim();

const fullName = (user: User) => `${user.firstName} ${user.lastName}`;

/**
 * Conta que o admin atual pode alterar. Rejeita contas protegidas e a própria conta
 * (para ninguém se trancar fora da administração).
 */
const requireManageableAccount = (targetId: string) => {
  const admin = requireAdmin();
  const account = getDb().accounts.find((a) => a.user.id === targetId);
  if (!account) throw new ServiceError('NOT_FOUND', 'Este utilizador não existe ou foi removido.');
  if (account.user.isProtected) throw new ForbiddenError('Esta conta é protegida e não pode ser alterada.');
  if (account.user.id === admin.id) throw new ForbiddenError('Não podes alterar a tua própria conta.');
  return account;
};

export const userService = {
  async getCurrentUser(): Promise<User> {
    await simulateDelay();
    return structuredClone(requireCurrentUser());
  },

  async getMySuggestions(): Promise<Suggestion[]> {
    const user = requireCurrentUser();
    return suggestionsService.listByAuthor(user.id);
  },

  /** Atualiza nome e apelido do utilizador atual. Devolve o utilizador atualizado. */
  async updateProfile({ firstName, lastName }: UpdateProfileInput): Promise<User> {
    await simulateDelay();
    const account = requireCurrentAccount();
    account.user = { ...account.user, firstName: firstName.trim(), lastName: lastName.trim() };
    persistDb();
    return structuredClone(account.user);
  },

  /** Altera a password. Rejeita com `InvalidCurrentPasswordError` se a password atual não coincidir. */
  async changePassword({ currentPassword, newPassword }: ChangePasswordInput): Promise<void> {
    await simulateDelay();
    const account = requireCurrentAccount();
    if (account.password !== currentPassword) throw new InvalidCurrentPasswordError();
    account.password = newPassword;
    persistDb();
  },

  /** Admin. Lista os utilizadores, com pesquisa por nome/email e filtro por papel. Ordenados por nome. */
  async list({ search = '', role = 'all' }: ListUsersParams = {}): Promise<User[]> {
    await simulateDelay();
    requireAdmin();
    const query = normalize(search);
    return getDb()
      .accounts.map((a) => a.user)
      .filter((u) => role === 'all' || u.role === role)
      .filter((u) => !query || normalize(`${fullName(u)} ${u.email}`).includes(query))
      .sort((a, b) => fullName(a).localeCompare(fullName(b), 'pt-PT'))
      .map((u) => structuredClone(u));
  },

  /** Admin. Promove ou despromove. Rejeita contas protegidas e a própria conta. */
  async setRole(id: string, role: UserRole): Promise<User> {
    await simulateDelay();
    const account = requireManageableAccount(id);
    account.user = { ...account.user, role };
    persistDb();
    return structuredClone(account.user);
  },

  /**
   * Admin. Apaga o utilizador com as suas sugestões, comentários (e respostas), votos em sugestões e votos
   * em votações. Rejeita contas protegidas e a própria conta.
   */
  async delete(id: string): Promise<void> {
    await simulateDelay();
    requireManageableAccount(id);
    deleteUserCascade(id);
    persistDb();
  },
};
