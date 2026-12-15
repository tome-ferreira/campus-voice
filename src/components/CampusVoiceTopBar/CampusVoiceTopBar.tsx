'use client';

import NextLink from 'next/link';
import Box, { type BoxProps } from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { CampusVoiceLogo } from '../CampusVoiceLogo';

export type CampusVoiceTopBarProps = Omit<BoxProps, 'children'> & {
  /** Destino do logo (só aparece em mobile; em desktop está na navegação lateral). */
  homeHref: string;
  /** Ações à direita (ex.: sino das notificações). */
  actions?: ReactNode;
};

/** Barra de topo que fica visível ao fazer scroll: logo em mobile e ações à direita. */
export function CampusVoiceTopBar({ homeHref, actions, sx, ...rest }: CampusVoiceTopBarProps) {
  return (
    <Box
      component="header"
      sx={[
        {
          position: 'sticky',
          top: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          bgcolor: 'background.default',
          display: 'flex',
          alignItems: 'center',
          minHeight: 56,
          gap: 1,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <Box
        component={NextLink}
        href={homeHref}
        sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1, color: 'text.primary', textDecoration: 'none' }}
      >
        <CampusVoiceLogo size={32} aria-hidden />
        <Typography component="span" sx={{ fontWeight: 700, fontSize: 18 }}>
          CampusVoice
        </Typography>
      </Box>
      <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>{actions}</Box>
    </Box>
  );
}
