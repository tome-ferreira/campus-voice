'use client';

import Box, { type BoxProps } from '@mui/material/Box';
import { NAV_CONFIGS } from '@/lib/navigation';
import type { AppArea } from '@/lib/routes';
import { LAYOUT } from '@/theme/layout';
import { CampusVoiceBottomNav } from '../CampusVoiceBottomNav';
import { CampusVoiceSideNav } from '../CampusVoiceSideNav';

export type CampusVoiceAppShellProps = BoxProps & {
  /** Escolhe a navegação: utilizador (Início / Votações / Perfil) ou administração. */
  variant?: AppArea;
};

export function CampusVoiceAppShell({ variant = 'user', children, sx, ...rest }: CampusVoiceAppShellProps) {
  const nav = NAV_CONFIGS[variant];
  return (
    <>
      <CampusVoiceSideNav {...nav} />
      <Box sx={{ pl: { md: `${LAYOUT.sideNavWidth}px` } }}>
        <Box
          component="main"
          sx={[
            {
              maxWidth: { xs: LAYOUT.maxWidth, md: LAYOUT.desktopMaxWidth + 64 },
              minHeight: '100dvh',
              mx: 'auto',
              px: { xs: 2, md: 4 },
              pt: { xs: 3, md: 5 },
              pb: {
                xs: `calc(${LAYOUT.bottomNavHeight}px + 32px + env(safe-area-inset-bottom))`,
                md: 6,
              },
            },
            ...(Array.isArray(sx) ? sx : [sx]),
          ]}
          {...rest}
        >
          {children}
        </Box>
      </Box>
      <CampusVoiceBottomNav items={nav.items} />
    </>
  );
}
