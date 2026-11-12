export type ServiceErrorCode =
  | 'NOT_FOUND'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'VALIDATION'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_TAKEN'
  | 'EMAIL_NOT_CONFIRMED'
  | 'INVALID_CODE'
  | 'INVALID_CURRENT_PASSWORD'
  | 'POLL_CLOSED'
  | 'SUGGESTION_APPLIED'
  | 'UNKNOWN';

/** Erro devolvido pelos services. `message` já vem em português, pronto a mostrar. */
export class ServiceError extends Error {
  constructor(
    public readonly code: ServiceErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ServiceError';
  }
}

export const getErrorMessage = (error: unknown, fallback = 'Ocorreu um erro inesperado. Tenta novamente.') =>
  error instanceof ServiceError ? error.message : fallback;

/** A password atual indicada em "Alterar password" não está correta. */
export class InvalidCurrentPasswordError extends ServiceError {
  constructor(message = 'A password atual não está correta.') {
    super('INVALID_CURRENT_PASSWORD', message);
    this.name = 'InvalidCurrentPasswordError';
  }
}

/**
 * Quem chama não tem permissão para esta ação (ex.: não é admin, ou o alvo é uma conta protegida).
 * Corresponde a um HTTP 403 do backend.
 */
export class ForbiddenError extends ServiceError {
  constructor(message = 'Não tens permissão para fazer esta ação.') {
    super('FORBIDDEN', message);
    this.name = 'ForbiddenError';
  }
}
