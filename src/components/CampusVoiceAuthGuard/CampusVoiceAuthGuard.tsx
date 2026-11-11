'use client';

import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { authService } from '@/services';

export interface CampusVoiceAuthGuardProps {
  children: ReactNode;
  /** Para onde ir quando não há sessão. */
  redirectTo?: string;
}

const subscribe = (callback: () => void) => authService.onSessionChange(callback);
const getSnapshot = () => authService.isAuthenticated();
/** No servidor não sabemos se há sessão (está em localStorage). */
const getServerSnapshot = () => null;

/**
 * Só mostra o conteúdo com sessão iniciada; caso contrário redireciona para o login.
 *
 * Os `children` são SEMPRE renderizados (apenas escondidos enquanto a sessão não está confirmada):
 * se o guard devolvesse só o spinner, o Next 16 deixava de renderizar o segmento da página no
 * servidor e acusava "Could not validate that a segment in your UI has instant navigation".
 * TODO: com o backend, fazer o redirect no servidor (`proxy.ts` + cookie de sessão) e simplificar isto.
 */
export function CampusVoiceAuthGuard({ children, redirectTo = '/login' }: CampusVoiceAuthGuardProps) {
  const router = useRouter();
  const authenticated = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (authenticated === false) router.replace(redirectTo);
  }, [authenticated, redirectTo, router]);

  return (
    <>
      {!authenticated && (
        <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
          <CircularProgress color="secondary" aria-label="A verificar sessão" />
        </Box>
      )}
      <Box hidden={!authenticated} sx={{ display: authenticated ? 'contents' : 'none' }}>
        {children}
      </Box>
    </>
  );
}
