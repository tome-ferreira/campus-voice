import type { ChangePasswordInput, Comment, Suggestion, UpdateProfileInput, User } from '@/types';
import { InvalidCurrentPasswordError } from './errors';
import { getDb, persistDb, requireCurrentAccount, requireCurrentUser, simulateDelay } from './mockStore';
import { suggestionsService } from './suggestionsService';

/**
 * As sugestões e comentários guardam uma cópia do autor. No mock atualizamos essas cópias
 * para o nome novo aparecer em toda a app (o backend fará isto com um join).
 */
const syncAuthorCopies = (user: User) => {
  const db = getDb();
  for (const suggestion of db.suggestions) {
    if (suggestion.author.id === user.id) suggestion.author = { ...user };
  }
  const visit = (comments: Comment[]) => {
    for (const comment of comments) {
      if (comment.author.id === user.id) comment.author = { ...user };
      visit(comment.replies);
    }
  };
  Object.values(db.comments).forEach(visit);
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
    syncAuthorCopies(account.user);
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
};
