/** Erro devolvido pela API: `message` em português, pronto a mostrar, e `errors` por campo (validação). */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const getErrorMessage = (error: unknown, fallback = 'Ocorreu um erro inesperado. Tenta novamente.') =>
  error instanceof ApiError ? error.message : fallback;

export const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404;
