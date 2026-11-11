import Stack, { type StackProps } from '@mui/material/Stack';
import type { ReactNode } from 'react';
import { ROUTES, type AppArea } from '@/lib/routes';
import type { Suggestion, VoteValue } from '@/types';
import { CampusVoiceAdminSuggestionCard } from '../CampusVoiceAdminSuggestionCard';
import { CampusVoiceEmptyState } from '../CampusVoiceEmptyState';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoiceSuggestionCard } from '../CampusVoiceSuggestionCard';
import { CampusVoiceSuggestionCardSkeleton } from '../CampusVoiceSuggestionCardSkeleton';

export type CampusVoiceSuggestionListProps = Omit<StackProps, 'children'> & {
  suggestions: Suggestion[] | undefined;
  /** `user`: cards com votos interativos; `admin`: cards só com a pontuação e links para `/admin/...`. */
  variant?: AppArea;
  loading?: boolean;
  /** Há erro? Mostra o estado de erro em vez da lista. */
  error?: boolean;
  onRetry?: () => void;
  /** Obrigatório na variante `user`. */
  onVote?: (id: string, value: VoteValue) => void;
  /** Ids com um voto a ser guardado (desativa os botões desse card). */
  pendingVoteIds?: ReadonlySet<string>;
  emptyTitle?: string;
  emptyDescription?: ReactNode;
  emptyAction?: ReactNode;
  skeletonCount?: number;
};

/** Lista de sugestões com estados de carregamento, erro e vazio. */
export function CampusVoiceSuggestionList({
  suggestions,
  variant = 'user',
  loading = false,
  error = false,
  onRetry,
  onVote,
  pendingVoteIds,
  emptyTitle = 'Ainda não há sugestões',
  emptyDescription = 'Sê o primeiro a partilhar uma ideia com a comunidade.',
  emptyAction,
  skeletonCount = 3,
  spacing = 1.5,
  ...rest
}: CampusVoiceSuggestionListProps) {
  if (loading) {
    return (
      <Stack spacing={spacing} aria-busy="true" aria-label="A carregar sugestões" {...rest}>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <CampusVoiceSuggestionCardSkeleton key={i} />
        ))}
      </Stack>
    );
  }

  if (error) {
    return <CampusVoiceErrorState title="Não foi possível carregar as sugestões" onRetry={onRetry} />;
  }

  if (!suggestions?.length) {
    return <CampusVoiceEmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <Stack component="ul" spacing={spacing} sx={{ listStyle: 'none', p: 0, m: 0 }} {...rest}>
      {suggestions.map((s) => {
        const common = {
          title: s.title,
          authorName: s.author.name,
          createdAt: s.createdAt,
          createdAtLabel: s.createdAtLabel,
          preview: s.body,
          commentCount: s.commentCount,
          commentCountLabel: s.commentCountLabel,
          appliedBadge: s.status === 'applied' ? s.statusLabel : null,
          scoreLabel: s.scoreLabel,
          href: ROUTES[variant].suggestion(s.id),
        };
        return (
          <li key={s.id}>
            {variant === 'admin' ? (
              <CampusVoiceAdminSuggestionCard {...common} />
            ) : (
              <CampusVoiceSuggestionCard
                {...common}
                id={s.id}
                userVote={s.userVote}
                onVote={(id, value) => onVote?.(id, value)}
                canVote={s.canVote && Boolean(onVote)}
                votesDisabledReason={s.votesDisabledReason}
                pending={pendingVoteIds?.has(s.id)}
              />
            )}
          </li>
        );
      })}
    </Stack>
  );
}
