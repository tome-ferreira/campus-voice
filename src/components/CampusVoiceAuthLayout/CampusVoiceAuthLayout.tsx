import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { LAYOUT } from '@/theme/layout';
import { CampusVoiceLogo } from '../CampusVoiceLogo';

export interface CampusVoiceAuthLayoutProps {
  title: string;
  /** Texto de apoio por baixo do título. */
  description?: ReactNode;
  children: ReactNode;
}

/** Layout dos ecrãs de autenticação: logo, título centrado e conteúdo. */
export function CampusVoiceAuthLayout({ title, description, children }: CampusVoiceAuthLayoutProps) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100dvh',
        maxWidth: LAYOUT.maxWidth,
        mx: 'auto',
        px: 3,
        py: { xs: 6, sm: 8 },
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', mb: 4 }}>
        <CampusVoiceLogo />
        <Typography variant="h1">{title}</Typography>
        {description && (
          <Typography variant="body1" color="text.secondary">
            {description}
          </Typography>
        )}
      </Stack>
      {children}
    </Box>
  );
}
