import Box, { type BoxProps } from '@mui/material/Box';
import { LAYOUT } from '@/theme/layout';
import { CampusVoiceBottomNav } from '../CampusVoiceBottomNav';
import { CampusVoiceSideNav } from '../CampusVoiceSideNav';

export type CampusVoiceAppShellProps = BoxProps;

/**
 * Estrutura das páginas com navegação.
 * Mobile: conteúdo até 480px + bottom nav fixa. Desktop (`md`+): navegação lateral + conteúdo até 720px.
 */
export function CampusVoiceAppShell({ children, sx, ...rest }: CampusVoiceAppShellProps) {
  return (
    <>
      <CampusVoiceSideNav />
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
      <CampusVoiceBottomNav />
    </>
  );
}
