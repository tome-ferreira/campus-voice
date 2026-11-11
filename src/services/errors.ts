export type ServiceErrorCode =
  | 'NOT_FOUND'
  | 'UNAUTHENTICATED'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_TAKEN'
  | 'EMAIL_NOT_CONFIRMED'
  | 'INVALID_CODE'
  | 'INVALID_CURRENT_PASSWORD'
  | 'POLL_CLOSED'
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
