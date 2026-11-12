'use client';

import Box from '@mui/material/Box';
import AddRounded from '@mui/icons-material/AddRounded';
import { POLL_SORT_OPTIONS, parseOptionParam } from '@/lib/listParams';
import { ROUTES, type AppArea } from '@/lib/routes';
import { useAsync } from '@/lib/useAsync';
import { useQueryParams } from '@/lib/useQueryParams';
import { pollsService } from '@/services';
import { CampusVoicePageHeader } from '../CampusVoicePageHeader';
import { CampusVoicePollList } from '../CampusVoicePollList';
import { CampusVoicePrimaryBtn } from '../CampusVoicePrimaryBtn';
import { CampusVoiceSortSelect } from '../CampusVoiceSortSelect';

export interface CampusVoicePollsViewProps {
  /** `admin`: botão "Nova votação" e cards que levam a `/admin/votacoes/...`. */
  mode: AppArea;
}

/** Lista de votações partilhada por `/votacoes` e `/admin/votacoes`. Usa `useSearchParams`: renderizar dentro de `<Suspense>`. */
export function CampusVoicePollsView({ mode }: CampusVoicePollsViewProps) {
  const isAdmin = mode === 'admin';
  const { searchParams, update } = useQueryParams();
  const sort = parseOptionParam(searchParams.get('sort'), POLL_SORT_OPTIONS);
  const polls = useAsync(() => pollsService.list(sort), sort);

  return (
    <>
      <CampusVoicePageHeader
        title="Votações"
        actions={
          isAdmin && (
            <CampusVoicePrimaryBtn href={ROUTES.admin.newPoll} startIcon={<AddRounded />} size="medium">
              Nova votação
            </CampusVoicePrimaryBtn>
          )
        }
      />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <CampusVoiceSortSelect options={POLL_SORT_OPTIONS} value={sort} onChange={(value) => update({ sort: value })} />
      </Box>
      <CampusVoicePollList
        variant={mode}
        polls={polls.data}
        loading={polls.loading}
        error={polls.error !== undefined}
        onRetry={polls.reload}
        emptyDescription={isAdmin ? 'Cria a primeira votação com o botão "Nova votação".' : undefined}
      />
    </>
  );
}
