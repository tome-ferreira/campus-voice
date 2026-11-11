import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import HowToVoteOutlined from '@mui/icons-material/HowToVoteOutlined';
import LightbulbOutlined from '@mui/icons-material/LightbulbOutlined';
import type { ReactNode } from 'react';
import { LAYOUT } from '@/theme/layout';
import { CampusVoiceLogo } from '../CampusVoiceLogo';

export interface CampusVoiceAuthLayoutProps {
  title: string;
  /** Texto de apoio por baixo do título. */
  description?: ReactNode;
  children: ReactNode;
}

const FEATURES = [
  { icon: <LightbulbOutlined />, text: 'Publica sugestões para melhorar o campus' },
  { icon: <ChatBubbleOutlineRounded />, text: 'Comenta e vota nas ideias da comunidade' },
  { icon: <HowToVoteOutlined />, text: 'Participa nas votações abertas pela Direção' },
];

/** Painel de apresentação à esquerda (só em desktop). */
function BrandPanel() {
  return (
    <Box
      sx={{
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 4,
        px: { md: 6, lg: 10 },
        py: 8,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
      }}
    >
      <CampusVoiceLogo size={64} sx={{ bgcolor: 'secondary.main', color: 'primary.main' }} />
      <div>
        <Typography variant="h1" component="p" sx={{ fontSize: '2.75rem', mb: 1.5 }}>
          CampusVoice
        </Typography>
        <Typography variant="h5" component="p" sx={{ fontWeight: 400, maxWidth: 420 }}>
          A voz da comunidade da ESTG.
        </Typography>
      </div>
      <Stack component="ul" spacing={2} sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {FEATURES.map((f) => (
          <Box component="li" key={f.text} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 40,
                height: 40,
                borderRadius: '12px',
                bgcolor: 'primary.light',
                flexShrink: 0,
              }}
            >
              {f.icon}
            </Box>
            <Typography variant="body1">{f.text}</Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

/**
 * Layout dos ecrãs de autenticação.
 * Mobile: logo, título centrado e conteúdo, com a altura do ecrã. Desktop: painel de marca à esquerda e o formulário num cartão à direita.
 */
export function CampusVoiceAuthLayout({ title, description, children }: CampusVoiceAuthLayoutProps) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100dvh',
        // mobile: coluna com a altura do ecrã, para um botão com `mt: 'auto'` poder ficar colado ao fundo
        display: { xs: 'flex', md: 'grid' },
        flexDirection: 'column',
        gridTemplateColumns: { md: 'minmax(360px, 5fr) 7fr' },
      }}
    >
      <BrandPanel />
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: { md: 'center' },
          justifyContent: 'center',
          px: { xs: 3, md: 6 },
          py: { xs: 6, sm: 8 },
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: { xs: LAYOUT.maxWidth, md: 460 },
            display: 'flex',
            flexDirection: 'column',
            p: { md: 5 },
            bgcolor: { md: 'background.paper' },
            border: { md: 1 },
            borderColor: { md: 'divider' },
            borderRadius: { md: '24px' },
          }}
        >
          <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', mb: 4 }}>
            <CampusVoiceLogo sx={{ display: { md: 'none' } }} />
            <Typography variant="h1">{title}</Typography>
            {description && (
              <Typography variant="body1" color="text.secondary">
                {description}
              </Typography>
            )}
          </Stack>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
