import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Card, { type CardProps } from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import type { VoteValue } from '@/types';
import { CampusVoiceCommentCount } from '../CampusVoiceCommentCount';
import { CampusVoiceUserMeta } from '../CampusVoiceUserMeta';
import { CampusVoiceVotesSection } from '../CampusVoiceVotesSection';

export type CampusVoiceSuggestionCardProps = Omit<CardProps, 'id' | 'title'> & {
  id: string;
  title: string;
  authorName: string;
  /** ISO 8601 */
  createdAt: string;
  preview: string;
  score: number;
  userVote: VoteValue;
  commentCount: number;
  onVote: (id: string, value: VoteValue) => void;
  /** Página de detalhe. O card inteiro é clicável. */
  href: string;
  voteDisabled?: boolean;
};

/** Elementos interativos por cima do link que cobre o card. */
const aboveOverlay = { position: 'relative', zIndex: 1 } as const;

/** Card de sugestão: votos, autor, título, excerto (3 linhas) e nº de comentários. */
export function CampusVoiceSuggestionCard({
  id,
  title,
  authorName,
  createdAt,
  preview,
  score,
  userVote,
  commentCount,
  onVote,
  href,
  voteDisabled,
  sx,
  ...rest
}: CampusVoiceSuggestionCardProps) {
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
      <CampusVoiceVotesSection
        score={score}
        userVote={userVote}
        onVote={(value) => onVote(id, value)}
        size="small"
        disabled={voteDisabled}
        sx={aboveOverlay}
      />

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <CampusVoiceUserMeta name={authorName} createdAt={createdAt} size="small" />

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
          <CampusVoiceCommentCount count={commentCount} href={`${href}#comentarios`} sx={[aboveOverlay, { mr: -1 }]} />
        </Box>
      </Box>
    </Card>
  );
}
