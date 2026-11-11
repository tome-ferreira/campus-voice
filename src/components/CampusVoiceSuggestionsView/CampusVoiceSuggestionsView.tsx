'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import AddRounded from '@mui/icons-material/AddRounded';
import { SUGGESTION_SORT_OPTIONS, SUGGESTION_STATUS_OPTIONS, parseOptionParam } from '@/lib/listParams';
import { ROUTES, SUGGESTION_DELETED_PARAM, type AppArea } from '@/lib/routes';
import { updateSuggestionInList } from '@/lib/suggestionVotes';
import { useAsync } from '@/lib/useAsync';
import { useQueryParams } from '@/lib/useQueryParams';
import { useSuggestionVoting } from '@/lib/useSuggestionVoting';
import { suggestionsService, userService } from '@/services';
import type { SuggestionStatusFilter } from '@/types';
import { CampusVoicePageHeader } from '../CampusVoicePageHeader';
import { CampusVoicePrimaryBtn } from '../CampusVoicePrimaryBtn';
import { CampusVoiceSectionTitle } from '../CampusVoiceSectionTitle';
import { CampusVoiceSortSelect } from '../CampusVoiceSortSelect';
import { CampusVoiceStatusFilterSelect } from '../CampusVoiceStatusFilterSelect';
import { CampusVoiceSuggestionList } from '../CampusVoiceSuggestionList';
import { CampusVoiceToast } from '../CampusVoiceToast';

export interface CampusVoiceSuggestionsViewProps {
  /** `user`: "Olá …", "Nova sugestão" e votos; `admin`: título "Sugestões" e cards só com a pontuação. */
  mode: AppArea;
}

const EMPTY_BY_STATUS: Record<SuggestionStatusFilter, { title: string; user: string; admin: string }> = {
  open: {
    title: 'Não há sugestões em aberto',
    user: 'Sê o primeiro a partilhar uma ideia com a comunidade.',
    admin: 'Quando a comunidade publicar sugestões, aparecem aqui.',
  },
  applied: {
    title: 'Ainda não há sugestões aplicadas',
    user: 'As sugestões que a Direção puser em prática aparecem aqui.',
    admin: 'Abre uma sugestão e usa "Marcar como aplicada".',
  },
  all: {
    title: 'Ainda não há sugestões',
    user: 'Sê o primeiro a partilhar uma ideia com a comunidade.',
    admin: 'Quando a comunidade publicar sugestões, aparecem aqui.',
  },
};

/**
 * Página de sugestões partilhada por `/` e `/admin/sugestoes`: cabeçalho, ordenação + estado
 * (na query string, `?sort=&status=`, "Em aberto" por defeito) e lista. Usa `useSearchParams`: renderizar dentro de `<Suspense>`.
 */
export function CampusVoiceSuggestionsView({ mode }: CampusVoiceSuggestionsViewProps) {
  const isAdmin = mode === 'admin';
  const { searchParams, update } = useQueryParams();
  const sort = parseOptionParam(searchParams.get('sort'), SUGGESTION_SORT_OPTIONS);
  const status = parseOptionParam(searchParams.get('status'), SUGGESTION_STATUS_OPTIONS);
  const deletedMessage = isAdmin && searchParams.has(SUGGESTION_DELETED_PARAM) ? 'Sugestão apagada.' : null;

  const user = useAsync(() => userService.getCurrentUser(), 'me');
  const suggestions = useAsync(() => suggestionsService.list({ sort, status }), `${sort}|${status}`);
  const voting = useSuggestionVoting(suggestions.data, (id, update) =>
    suggestions.setData((list) => updateSuggestionInList(list, id, update)),
  );
  const empty = EMPTY_BY_STATUS[status];

  const filters = (
    <Box sx={{ display: 'flex', gap: 1.5, justifyContent: { md: 'flex-end' } }}>
      <CampusVoiceSortSelect
        options={SUGGESTION_SORT_OPTIONS}
        value={sort}
        onChange={(value) => update({ sort: value })}
        sx={{ flex: { xs: 1, md: '0 0 200px' }, minWidth: 0 }}
      />
      <CampusVoiceStatusFilterSelect
        value={status}
        onChange={(value) => update({ status: value })}
        sx={{ flex: { xs: 1, md: '0 0 180px' }, minWidth: 0 }}
      />
    </Box>
  );

  const list = (
    <CampusVoiceSuggestionList
      variant={mode}
      suggestions={suggestions.data}
      loading={suggestions.loading}
      error={suggestions.error !== undefined}
      onRetry={suggestions.reload}
      onVote={isAdmin ? undefined : voting.vote}
      pendingVoteIds={voting.pendingIds}
      emptyTitle={empty.title}
      emptyDescription={empty[mode]}
    />
  );

  return (
    <>
      {isAdmin ? (
        <>
          <CampusVoicePageHeader title="Sugestões" />
          <Stack spacing={2}>
            {filters}
            {list}
          </Stack>
        </>
      ) : (
        <>
          <CampusVoicePageHeader
            title={user.data ? `Olá ${user.data.firstName}` : <Skeleton width={160} aria-label="A carregar" />}
          />
          <Stack spacing={3}>
            <CampusVoicePrimaryBtn
              href={ROUTES.user.newSuggestion}
              startIcon={<AddRounded />}
              fullWidth
              sx={{ display: { md: 'none' } }}
            >
              Nova sugestão
            </CampusVoicePrimaryBtn>
            <Stack spacing={2}>
              <CampusVoiceSectionTitle>Sugestões</CampusVoiceSectionTitle>
              {filters}
              {list}
            </Stack>
          </Stack>
        </>
      )}

      <CampusVoiceToast
        message={voting.error ?? deletedMessage}
        severity={voting.error ? 'error' : 'success'}
        onClose={() => (voting.error ? voting.clearError() : update({ [SUGGESTION_DELETED_PARAM]: null }))}
      />
    </>
  );
}
