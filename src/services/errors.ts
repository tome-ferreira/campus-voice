export type ServiceErrorCode =
  | 'NOT_FOUND'
  | 'UNAUTHENTICATED'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_TAKEN'
  | 'EMAIL_NOT_CONFIRMED'
  | 'INVALID_CODE'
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
