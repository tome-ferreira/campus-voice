export type UserRole = 'user' | 'admin';

/** Filtro da lista de utilizadores (área de administração). */
export type UserRoleFilter = UserRole | 'all';

/** Utilizador como a API o devolve (já com o nome completo e a label do papel). */
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  /** "Ana Silva" */
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  /** "Admin" / "Utilizador" */
  roleLabel: string;
  /** Conta protegida (`admin@ipvc.pt`): não pode ser despromovida nem apagada. */
  isProtected: boolean;
}

/** Utilizador com sessão iniciada (`GET /auth/me`). */
export interface CurrentUser extends User {
  /** "Olá Ana" */
  greeting: string;
}

/** Linha da lista de utilizadores da administração (`GET /users`). */
export interface ManagedUser extends User {
  isCurrentUser: boolean;
  /** `true` se a conta já confirmou o email. */
  emailVerified: boolean;
  canChangeRole: boolean;
  canDelete: boolean;
  /** Porque estão bloqueadas as ações ("Conta protegida", ...), ou `null`. */
  lockReason: string | null;
}

/** Autor de uma sugestão ou comentário. */
export interface UserSummary {
  id: string;
  name: string;
  firstName: string;
}

/** Dados editáveis em "Editar conta". O email não pode ser alterado. */
export interface UpdateProfileInput {
  firstName: string;
  lastName: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface ListUsersParams {
  search?: string;
  role?: UserRoleFilter;
}
