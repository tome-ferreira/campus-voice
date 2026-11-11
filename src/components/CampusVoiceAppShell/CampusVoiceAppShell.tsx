import Box, { type BoxProps } from '@mui/material/Box';
import { LAYOUT } from '@/theme/layout';
import { CampusVoiceBottomNav } from '../CampusVoiceBottomNav';

export type CampusVoiceAppShellProps = BoxProps;

/** Contentor mobile (max. 480px) com a bottom navigation fixa. */
export function CampusVoiceAppShell({ children, sx, ...rest }: CampusVoiceAppShellProps) {
  return (
    <>
      <Box
        component="main"
        sx={[
          {
            maxWidth: LAYOUT.maxWidth,
            minHeight: '100dvh',
            mx: 'auto',
            px: 2,
            pt: 3,
            pb: `calc(${LAYOUT.bottomNavHeight}px + 32px + env(safe-area-inset-bottom))`,
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...rest}
      >
        {children}
      </Box>
      <CampusVoiceBottomNav />
    </>
  );
}
