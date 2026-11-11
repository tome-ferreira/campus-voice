'use client';

import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { homeHrefForRole } from '@/lib/routes';
import { authService } from '@/services';
import type { UserRole } from '@/types';

export interface CampusVoiceAuthGuardProps {
  children: ReactNode;
  /** Papel exigido. Quem tiver o outro papel é levado para a página inicial da sua área. */
  requiredRole: UserRole;
  redirectTo?: string;
}

const subscribe = (callback: () => void) => authService.onSessionChange(callback);
/** `null` = sem sessão. */
const getSnapshot = () => authService.getSessionRole();
/** No servidor não sabemos se há sessão (está em localStorage). */
const getServerSnapshot = () => undefined;

/**
 * Só mostra o conteúdo com sessão iniciada e o papel certo; sem sessão redireciona para o login,
 * com o outro papel redireciona para a área desse papel.
 *
 * Os `children` são SEMPRE renderizados (apenas escondidos enquanto a sessão não está confirmada):
 * se o guard devolvesse só o spinner, o Next 16 deixava de renderizar o segmento da página no
 * servidor e acusava "Could not validate that a segment in your UI has instant navigation".
 * TODO: com o backend, fazer o redirect no servidor (`proxy.ts` + cookie de sessão) e simplificar isto.
 */
export function CampusVoiceAuthGuard({ children, requiredRole, redirectTo = '/login' }: CampusVoiceAuthGuardProps) {
  const router = useRouter();
  const role = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const allowed = role === requiredRole;

  useEffect(() => {
    if (role === null) router.replace(redirectTo);
    else if (role !== undefined && role !== requiredRole) router.replace(homeHrefForRole(role));
  }, [role, requiredRole, redirectTo, router]);

  return (
    <>
      {!allowed && (
        <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
          <CircularProgress color="secondary" aria-label="A verificar sessão" />
        </Box>
      )}
      <Box hidden={!allowed} sx={{ display: allowed ? 'contents' : 'none' }}>
        {children}
      </Box>
    </>
  );
}
