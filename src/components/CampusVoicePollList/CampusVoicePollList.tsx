import Box, { type BoxProps } from '@mui/material/Box';
import HowToVoteOutlined from '@mui/icons-material/HowToVoteOutlined';
import { ROUTES, type AppArea } from '@/lib/routes';
import type { Poll } from '@/types';
import { CampusVoiceEmptyState } from '../CampusVoiceEmptyState';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoicePollCard } from '../CampusVoicePollCard';
import { CampusVoicePollCardSkeleton } from '../CampusVoicePollCardSkeleton';

export type CampusVoicePollListProps = Omit<BoxProps, 'children'> & {
  polls: Poll[] | undefined;
  /** Para onde levam os cards (`/votacoes/...` ou `/admin/votacoes/...`). */
  variant?: AppArea;
  emptyDescription?: string;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  skeletonCount?: number;
};

/** Uma coluna em mobile, duas em desktop; os cards de cada linha ficam com a mesma altura. */
const gridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
  gap: 1.5,
  listStyle: 'none',
  p: 0,
  m: 0,
  '& > *, & > li > *': { height: '100%' },
} as const;

/** Lista de votações com estados de carregamento, erro e vazio. */
export function CampusVoicePollList({
  polls,
  variant = 'user',
  emptyDescription = 'Quando a Direção abrir uma votação, vais encontrá-la aqui.',
  loading = false,
  error = false,
  onRetry,
  skeletonCount = 4,
  sx,
  ...rest
}: CampusVoicePollListProps) {
  const rootSx = [gridSx, ...(Array.isArray(sx) ? sx : [sx])];

  if (loading) {
    return (
      <Box sx={rootSx} aria-busy="true" aria-label="A carregar votações" {...rest}>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <CampusVoicePollCardSkeleton key={i} />
        ))}
      </Box>
    );
  }

  if (error) {
    return <CampusVoiceErrorState title="Não foi possível carregar as votações" onRetry={onRetry} />;
  }

  if (!polls?.length) {
    return <CampusVoiceEmptyState icon={<HowToVoteOutlined />} title="Não há votações" description={emptyDescription} />;
  }

  return (
    <Box component="ul" sx={rootSx} {...rest}>
      {polls.map((poll) => (
        <li key={poll.id}>
          <CampusVoicePollCard
            title={poll.title}
            openedAtLabel={poll.openedAtLabel}
            closesAtLabel={poll.closesAtLabel}
            status={poll.status}
            statusLabel={poll.statusLabel}
            voted={poll.hasVoted}
            href={ROUTES[variant].poll(poll.id)}
          />
        </li>
      ))}
    </Box>
  );
}
