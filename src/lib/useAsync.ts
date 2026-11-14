'use client';

import { useCallback, useEffect, useEffectEvent, useState } from 'react';

interface AsyncState<T> {
  key: string | null;
  data?: T;
  error?: unknown;
}

export interface UseAsyncResult<T> {
  data: T | undefined;
  error: unknown;
  loading: boolean;
  /** Volta a correr o loader (ex.: botão "Tentar novamente"). */
  reload: () => void;
  /** Substitui os dados (ex.: pelo objeto devolvido pela API depois de uma ação). */
  setData: (updater: (current: T) => T) => void;
}

/**
 * Carrega dados de um service. Volta a carregar sempre que `key` muda
 * (ex.: a ordenação escolhida) ou quando se chama `reload()`.
 */
export function useAsync<T>(loader: () => Promise<T>, key = 'default'): UseAsyncResult<T> {
  const [state, setState] = useState<AsyncState<T>>({ key: null });
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${key}#${attempt}`;
  const runLoader = useEffectEvent(loader);

  useEffect(() => {
    let active = true;
    runLoader().then(
      (data) => active && setState({ key: requestKey, data }),
      (error: unknown) => active && setState({ key: requestKey, error }),
    );
    return () => {
      active = false;
    };
  }, [requestKey]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const setData = useCallback((updater: (current: T) => T) => {
    setState((current) => (current.data === undefined ? current : { ...current, data: updater(current.data) }));
  }, []);

  const loading = state.key !== requestKey;
  return {
    data: loading ? undefined : state.data,
    error: loading ? undefined : state.error,
    loading,
    reload,
    setData,
  };
}
