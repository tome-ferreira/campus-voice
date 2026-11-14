import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError, getErrorMessage } from '@/services';

/**
 * Mostra nos campos os erros de validação devolvidos pela API (`400 { errors: { campo: mensagem } }`).
 * `fieldName` converte a chave da API no nome do campo do formulário (ex.: `options.1` → `options.1.label`).
 * Devolve `true` se havia erros por campo (o primeiro campo recebe o foco).
 */
export function applyApiFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldName: (key: string) => string = (key) => key,
): boolean {
  if (!(error instanceof ApiError)) return false;
  const entries = Object.entries(error.errors);
  entries.forEach(([key, message], index) => {
    setError(fieldName(key) as Path<T>, { message }, { shouldFocus: index === 0 });
  });
  return entries.length > 0;
}

export interface FormAlertState {
  message: string;
  severity: 'error' | 'info';
}

/**
 * Alerta do formulário a partir de um erro da API. Funcionalidades ainda não disponíveis (501)
 * aparecem como informação, com a mensagem devolvida pela API.
 */
export function apiAlert(error: unknown, fallback: string): FormAlertState {
  return {
    message: getErrorMessage(error, fallback),
    severity: error instanceof ApiError && error.status === 501 ? 'info' : 'error',
  };
}
