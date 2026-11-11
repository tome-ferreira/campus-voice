import Stack, { type StackProps } from '@mui/material/Stack';
import type { ReactNode } from 'react';
import type { Suggestion, VoteValue } from '@/types';
import { CampusVoiceEmptyState } from '../CampusVoiceEmptyState';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoiceSuggestionCard } from '../CampusVoiceSuggestionCard';
import { CampusVoiceSuggestionCardSkeleton } from '../CampusVoiceSuggestionCardSkeleton';

export type CampusVoiceSuggestionListProps = Omit<StackProps, 'children'> & {
  suggestions: Suggestion[] | undefined;
  loading?: boolean;
  /** Há erro? Mostra o estado de erro em vez da lista. */
  error?: boolean;
  onRetry?: () => void;
  onVote: (id: string, value: VoteValue) => void;
  /** Ids com um voto a ser guardado (desativa os botões desse card). */
  pendingVoteIds?: ReadonlySet<string>;
  emptyTitle?: string;
  emptyDescription?: ReactNode;
  emptyAction?: ReactNode;
  skeletonCount?: number;
};

export const suggestionHref = (id: string) => `/sugestoes/${id}`;

/** Lista de sugestões com estados de carregamento, erro e vazio. */
export function CampusVoiceSuggestionList({
  suggestions,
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
      {suggestions.map((s) => (
        <li key={s.id}>
          <CampusVoiceSuggestionCard
            id={s.id}
            title={s.title}
            authorName={`${s.author.firstName} ${s.author.lastName}`}
            createdAt={s.createdAt}
            preview={s.body}
            score={s.score}
            userVote={s.userVote}
            commentCount={s.commentCount}
            onVote={onVote}
            href={suggestionHref(s.id)}
            voteDisabled={pendingVoteIds?.has(s.id)}
          />
        </li>
      ))}
    </Stack>
  );
}
