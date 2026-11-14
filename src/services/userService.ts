import type {
  ChangePasswordInput,
  CurrentUser,
  ListUsersParams,
  ManagedUser,
  Suggestion,
  UpdateProfileInput,
  UserRole,
} from '@/types';
import { api } from './apiClient';
import { session } from './session';

export const userService = {
  /** Utilizador atual (com a saudação). Atualiza também a sessão guardada. */
  async getCurrentUser(): Promise<CurrentUser> {
    const user = await api.get<CurrentUser>('/auth/me');
    session.setUser(user);
    return user;
  },

  getMySuggestions: () => api.get<Suggestion[]>('/me/suggestions'),

  async updateProfile(input: UpdateProfileInput): Promise<CurrentUser> {
    const user = await api.patch<CurrentUser>('/me', input);
    session.setUser(user);
    return user;
  },

  // TODO: a API responde 501 (ainda não implementado).
  changePassword: (input: ChangePasswordInput) => api.put<void>('/me/password', input),

  /** Admin. */
  list: ({ search, role }: ListUsersParams = {}) => api.get<ManagedUser[]>('/users', { search, role }),

  /** Admin. */
  setRole: (id: string, role: UserRole) => api.patch<ManagedUser>(`/users/${id}/role`, { role }),

  /** Admin. Apaga também as sugestões, comentários e votos do utilizador. */
  delete: (id: string) => api.delete<void>(`/users/${id}`),
};
