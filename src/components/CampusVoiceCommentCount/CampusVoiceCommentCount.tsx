import NextLink from 'next/link';
import Box, { type BoxProps } from '@mui/material/Box';
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';

export type CampusVoiceCommentCountProps = Omit<BoxProps, 'children'> & {
  count: number;
  /** Se existir, o contador é um link (ex.: para os comentários da sugestão). */
  href?: string;
};

export const commentCountLabel = (count: number) => `${count} ${count === 1 ? 'comentário' : 'comentários'}`;

/** Ícone de balão + número de comentários. */
export function CampusVoiceCommentCount({ count, href, sx, ...rest }: CampusVoiceCommentCountProps) {
  const content = (
    <>
      <ChatBubbleOutlineRounded fontSize="small" />
      <span aria-hidden>{count}</span>
    </>
  );
  const baseSx = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.75,
    color: 'text.secondary',
    fontWeight: 600,
    fontSize: '0.875rem',
    fontVariantNumeric: 'tabular-nums',
  } as const;

  if (href) {
    return (
      <Box
        component={NextLink}
        href={href}
        aria-label={commentCountLabel(count)}
        sx={[
          baseSx,
          {
            minHeight: 44,
            px: 1,
            borderRadius: '8px',
            textDecoration: 'none',
            '&:hover': { color: 'text.primary', bgcolor: 'neutral.100' },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...rest}
      >
        {content}
      </Box>
    );
  }

  return (
    <Box aria-label={commentCountLabel(count)} role="img" sx={[baseSx, ...(Array.isArray(sx) ? sx : [sx])]} {...rest}>
      {content}
    </Box>
  );
}
