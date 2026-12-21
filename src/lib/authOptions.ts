'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { authService } from '@/services';
import type { AuthOptions } from '@/types';
import { useAsync } from './useAsync';

/** Mensagem da API mostrada no login depois de um registo que não precisa de confirmação. */
export const LOGIN_MESSAGE_STORAGE_KEY = 'campusvoice.login.message';

/**
 * Fluxos que dependem do envio de emails (`GET /auth/options`).
 * `undefined` enquanto carrega ou se o pedido falhar.
 */
export function useAuthOptions(): AuthOptions | undefined {
  return useAsync(() => authService.getOptions(), 'auth-options').data;
}

/** Manda para `/login` as páginas de um fluxo que a API diz não estar disponível. */
export function useRequireAuthOption(option: keyof AuthOptions) {
  const router = useRouter();
  const options = useAuthOptions();

  useEffect(() => {
    if (options && !options[option]) router.replace('/login');
  }, [options, option, router]);
}

const subscribe = () => () => {};

/** Lê a mensagem guardada para o login (`undefined` no servidor, `null` se não existir). */
export function useLoginMessage(): string | null | undefined {
  return useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(LOGIN_MESSAGE_STORAGE_KEY),
    () => undefined,
  );
}
