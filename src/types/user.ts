export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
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
