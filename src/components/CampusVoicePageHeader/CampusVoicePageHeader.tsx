'use client';

import Box, { type BoxProps } from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { CampusVoiceIconBtn } from '../CampusVoiceIconBtn';

export type CampusVoicePageHeaderProps = Omit<BoxProps, 'title'> & {
  title?: ReactNode;
  /** Mostra o botão de voltar. */
  showBack?: boolean;
  /** Destino do botão de voltar; sem ele usa `router.back()`. */
  backHref?: string;
  /** Slot à direita (botões, select, ...). */
  actions?: ReactNode;
};

/** Cabeçalho de página: voltar opcional, título grande e ações à direita. */
export function CampusVoicePageHeader({
  title,
  showBack = false,
  backHref,
  actions,
  sx,
  ...rest
}: CampusVoicePageHeaderProps) {
  const router = useRouter();
  const hasBack = showBack || Boolean(backHref);

  return (
    <Box
      component="header"
      sx={[{ mb: 3, display: 'flex', flexDirection: 'column', gap: 1 }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      {hasBack && (
        <Box sx={{ ml: -1.5 }}>
          <CampusVoiceIconBtn
            aria-label="Voltar"
            {...(backHref ? { href: backHref } : { onClick: () => router.back() })}
          >
            <ArrowBackRounded />
          </CampusVoiceIconBtn>
        </Box>
      )}
      {(title || actions) && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          {title && (
            <Typography variant="h1" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              {title}
            </Typography>
          )}
          {actions && <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>{actions}</Box>}
        </Box>
      )}
    </Box>
  );
}
