import type { CurrentUser } from './user';

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: CurrentUser;
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

/** `POST /auth/register`: com `requiresEmailConfirmation: false` a conta já está confirmada. */
export interface RegisterResponse {
  message: string;
  requiresEmailConfirmation: boolean;
}

/** `GET /auth/options`: fluxos que dependem do envio de emails neste servidor. */
export interface AuthOptions {
  requiresEmailConfirmation: boolean;
  canRecoverPassword: boolean;
}

export interface PasswordResetInput {
  email: string;
  code: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface VerifyPasswordResetInput {
  email: string;
  code: string;
}

export interface PasswordResetResponse {
  message: string;
}
