import { ApiError } from './errors';
import { session } from './session';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

const NETWORK_ERROR = 'Não foi possível contactar o servidor. Verifica a ligação e tenta novamente.';
const UNKNOWN_ERROR = 'Ocorreu um erro inesperado. Tenta novamente.';

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
type Query = Record<string, string | undefined>;

/**
 * Pedido à API: junta o token `Bearer`, converte o JSON e transforma as respostas de erro em `ApiError`.
 * Num `401` com sessão iniciada (token inválido ou expirado), limpa a sessão (e o guard manda para `/login`).
 */
async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const token = session.getToken();
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, NETWORK_ERROR);
  }

  const data: unknown = response.status === 204 ? undefined : await response.json().catch(() => undefined);

  if (!response.ok) {
    const payload = (data ?? {}) as { message?: string; errors?: Record<string, string> };
    // sessão inválida: ao limpar a sessão, o CampusVoiceAuthGuard redireciona para /login
    if (response.status === 401 && token) session.clear();
    throw new ApiError(response.status, payload.message ?? UNKNOWN_ERROR, payload.errors);
  }

  return data as T;
}

const withQuery = (path: string, params: Query) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
  const text = query.toString();
  return text ? `${path}?${text}` : path;
};

export const api = {
  get: <T>(path: string, params: Query = {}) => request<T>('GET', withQuery(path, params)),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
