export type UserRole = 'user' | 'admin';

/** Filtro da lista de utilizadores (área de administração). */
export type UserRoleFilter = UserRole | 'all';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  /**
   * Conta protegida (só a `admin@ipvc.pt`, criada pelo servidor ao arrancar):
   * não pode ser despromovida nem apagada. O frontend decide sempre por esta flag, nunca pelo email.
   */
  isProtected: boolean;
}

/** Dados editáveis em "Editar conta". O email não pode ser alterado. */
export interface UpdateProfileInput {
  firstName: string;
  lastName: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface ListUsersParams {
  /** Pesquisa por nome ou email (sem distinguir maiúsculas nem acentos). */
  search?: string;
  role?: UserRoleFilter;
}
