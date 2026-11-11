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

/** Só mostra o conteúdo com sessão iniciada; caso contrário redireciona para o login. */
export function CampusVoiceAuthGuard({ children, redirectTo = '/login' }: CampusVoiceAuthGuardProps) {
  const router = useRouter();
  const authenticated = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (authenticated === false) router.replace(redirectTo);
  }, [authenticated, redirectTo, router]);

  if (!authenticated) {
    return (
      <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress color="secondary" aria-label="A verificar sessão" />
      </Box>
    );
  }
  return children;
}
