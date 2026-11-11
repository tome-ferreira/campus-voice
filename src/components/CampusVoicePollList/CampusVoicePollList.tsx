import Stack, { type StackProps } from '@mui/material/Stack';
import HowToVoteOutlined from '@mui/icons-material/HowToVoteOutlined';
import type { Poll } from '@/types';
import { CampusVoiceEmptyState } from '../CampusVoiceEmptyState';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoicePollCard } from '../CampusVoicePollCard';
import { CampusVoicePollCardSkeleton } from '../CampusVoicePollCardSkeleton';

export type CampusVoicePollListProps = Omit<StackProps, 'children'> & {
  polls: Poll[] | undefined;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  skeletonCount?: number;
};

export const pollHref = (id: string) => `/votacoes/${id}`;

/** Lista de votações com estados de carregamento, erro e vazio. */
export function CampusVoicePollList({
  polls,
  loading = false,
  error = false,
  onRetry,
  skeletonCount = 3,
  spacing = 1.5,
  ...rest
}: CampusVoicePollListProps) {
  if (loading) {
    return (
      <Stack spacing={spacing} aria-busy="true" aria-label="A carregar votações" {...rest}>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <CampusVoicePollCardSkeleton key={i} />
        ))}
      </Stack>
    );
  }

  if (error) {
    return <CampusVoiceErrorState title="Não foi possível carregar as votações" onRetry={onRetry} />;
  }

  if (!polls?.length) {
    return (
      <CampusVoiceEmptyState
        icon={<HowToVoteOutlined />}
        title="Não há votações"
        description="Quando a Direção abrir uma votação, vais encontrá-la aqui."
      />
    );
  }

  return (
    <Stack component="ul" spacing={spacing} sx={{ listStyle: 'none', p: 0, m: 0 }} {...rest}>
      {polls.map((poll) => (
        <li key={poll.id}>
          <CampusVoicePollCard
            title={poll.title}
            openedAt={poll.openedAt}
            closesAt={poll.closesAt}
            status={poll.status}
            voted={poll.userOptionId !== null}
            href={pollHref(poll.id)}
          />
        </li>
      ))}
    </Stack>
  );
}
