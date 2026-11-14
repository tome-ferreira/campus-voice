import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Card, { type CardProps } from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { CampusVoiceCommentCount } from '../CampusVoiceCommentCount';
import { CampusVoiceSuccessBadge } from '../CampusVoiceSuccessBadge';
import { CampusVoiceUserMeta } from '../CampusVoiceUserMeta';

export type CampusVoiceSuggestionCardBaseProps = Omit<CardProps, 'title'> & {
  title: string;
  authorName: string;
  /** ISO 8601 */
  createdAt: string;
  /** "Há 2 horas" (vem da API) */
  createdAtLabel: string;
  preview: string;
  commentCount: number;
  /** "21 comentários" (vem da API) */
  commentCountLabel: string;
  /** Texto do selo de sugestão aplicada ("Aplicada"), ou `null` se estiver em aberto. */
  appliedBadge: string | null;
  /** Página de detalhe. O card inteiro é clicável. */
  href: string;
  /** Slot à esquerda: votos interativos (utilizador) ou só a pontuação (administração). */
  votes: ReactNode;
};

/** Elementos interativos por cima do link que cobre o card. */
export const aboveCardOverlay = { position: 'relative', zIndex: 1 } as const;

/** Estrutura comum dos cards de sugestão: votos, autor, título (+ badge "Aplicada"), excerto e nº de comentários. */
export function CampusVoiceSuggestionCardBase({
  title,
  authorName,
  createdAt,
  createdAtLabel,
  preview,
  commentCount,
  commentCountLabel,
  appliedBadge,
  href,
  votes,
  sx,
  ...rest
}: CampusVoiceSuggestionCardBaseProps) {
  return (
    <Card
      component="article"
      sx={[
        {
          position: 'relative',
          display: 'flex',
          gap: 1,
          p: 2,
          pl: 1,
          transition: 'border-color 150ms',
          '&:hover': { borderColor: 'ink.200' },
          '&:has(a[data-card-link]:focus-visible)': { outline: 2, outlineColor: 'secondary.main', outlineOffset: 2 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      {votes}

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <CampusVoiceUserMeta name={authorName} createdAt={createdAt} createdAtLabel={createdAtLabel} size="small" />

        <Typography variant="h5" component="h3">
          <Box
            component={NextLink}
            href={href}
            data-card-link
            sx={{
              color: 'inherit',
              textDecoration: 'none',
              outline: 'none',
              // "stretched link": torna o card todo clicável sem aninhar elementos interativos
              '&::after': { content: '""', position: 'absolute', inset: 0, borderRadius: 'inherit' },
            }}
          >
            {title}
          </Box>
        </Typography>

        {appliedBadge && <CampusVoiceSuccessBadge label={appliedBadge} />}

        {preview && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              overflowWrap: 'anywhere',
            }}
          >
            {preview}
          </Typography>
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: -0.5 }}>
          <Typography
            variant="body2"
            aria-hidden
            sx={{
              fontWeight: 600,
              textDecoration: 'underline',
              textDecorationColor: (theme) => theme.palette.primary.main,
              textDecorationThickness: 2,
              textUnderlineOffset: 3,
            }}
          >
            Continuar a ler
          </Typography>
          <CampusVoiceCommentCount count={commentCount} label={commentCountLabel} href={`${href}#comentarios`} sx={[aboveCardOverlay, { mr: -1 }]} />
        </Box>
      </Box>
    </Card>
  );
}
