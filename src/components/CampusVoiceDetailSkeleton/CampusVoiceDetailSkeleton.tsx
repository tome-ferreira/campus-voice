import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack, { type StackProps } from '@mui/material/Stack';

export type CampusVoiceDetailSkeletonProps = Omit<StackProps, 'children'> & {
  /** Número de linhas de texto. */
  lines?: number;
  /** Blocos por baixo do texto (ex.: opções de votação). */
  blocks?: number;
};

/** Placeholder de carregamento das páginas de detalhe (sugestão, votação). */
export function CampusVoiceDetailSkeleton({ lines = 5, blocks = 0, ...rest }: CampusVoiceDetailSkeletonProps) {
  return (
    <Stack spacing={2} aria-busy="true" aria-label="A carregar" {...rest}>
      <Skeleton variant="text" width="80%" sx={{ fontSize: '2rem' }} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Skeleton variant="circular" width={32} height={32} />
        <Skeleton variant="text" width="40%" />
      </Box>
      <Box>
        {Array.from({ length: lines }, (_, i) => (
          <Skeleton key={i} variant="text" width={i === lines - 1 ? '55%' : '100%'} />
        ))}
      </Box>
      {Array.from({ length: blocks }, (_, i) => (
        <Skeleton key={i} variant="rounded" height={56} />
      ))}
    </Stack>
  );
}
