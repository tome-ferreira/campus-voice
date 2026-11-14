import Box, { type BoxProps } from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ArrowUpwardRounded from '@mui/icons-material/ArrowUpwardRounded';

export type CampusVoiceScoreProps = Omit<BoxProps, 'children'> & {
  /** Pontuação já formatada pela API. */
  scoreLabel: string;
  size?: 'small' | 'medium';
  orientation?: 'vertical' | 'horizontal';
};

/** Pontuação só de leitura (seta para cima + número), sem botões. Usada onde a administração vê os votos. */
export function CampusVoiceScore({ scoreLabel, size = 'medium', orientation = 'vertical', sx, ...rest }: CampusVoiceScoreProps) {
  const small = size === 'small';
  return (
    <Box
      role="img"
      aria-label={`Pontuação: ${scoreLabel}`}
      sx={[
        {
          display: 'flex',
          flexDirection: orientation === 'vertical' ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5,
          flexShrink: 0,
          minWidth: 44,
          color: 'text.secondary',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <ArrowUpwardRounded fontSize={small ? 'small' : 'medium'} />
      <Typography
        component="span"
        variant={small ? 'subtitle2' : 'h6'}
        sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'text.primary' }}
      >
        {scoreLabel}
      </Typography>
    </Box>
  );
}
