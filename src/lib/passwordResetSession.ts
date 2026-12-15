'use client';

import { useSyncExternalStore } from 'react';

export const PASSWORD_RESET_STORAGE_KEYS = {
  email: 'campusvoice.passwordReset.email',
  code: 'campusvoice.passwordReset.code',
  message: 'campusvoice.passwordReset.message',
} as const;

type PasswordResetStorageKey = (typeof PASSWORD_RESET_STORAGE_KEYS)[keyof typeof PASSWORD_RESET_STORAGE_KEYS];

export function clearPasswordResetSession() {
  Object.values(PASSWORD_RESET_STORAGE_KEYS).forEach((key) => sessionStorage.removeItem(key));
}

const subscribe = () => () => {};

/**
 * Lê um valor da recuperação de password guardado em `sessionStorage`.
 * `undefined` no servidor (ainda não se sabe), `null` se não existir.
 */
export function usePasswordResetValue(key: PasswordResetStorageKey): string | null | undefined {
  return useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(key),
    () => undefined,
  );
}
