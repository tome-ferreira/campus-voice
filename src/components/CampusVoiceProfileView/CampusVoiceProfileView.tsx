'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import AddRounded from '@mui/icons-material/AddRounded';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ROUTES, type AppArea } from '@/lib/routes';
import { updateSuggestionInList } from '@/lib/suggestionVotes';
import { useAsync } from '@/lib/useAsync';
import { useSuggestionVoting } from '@/lib/useSuggestionVoting';
import { authService, userService } from '@/services';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoicePageHeader } from '../CampusVoicePageHeader';
import { CampusVoicePrimaryBtn } from '../CampusVoicePrimaryBtn';
import { CampusVoiceProfileHeader } from '../CampusVoiceProfileHeader';
import { CampusVoiceProfileHeaderSkeleton } from '../CampusVoiceProfileHeaderSkeleton';
import { CampusVoiceRoleChip } from '../CampusVoiceRoleChip';
import { CampusVoiceSecondaryBtn } from '../CampusVoiceSecondaryBtn';
import { CampusVoiceSectionTitle } from '../CampusVoiceSectionTitle';
import { CampusVoiceSuggestionList } from '../CampusVoiceSuggestionList';
import { CampusVoiceToast } from '../CampusVoiceToast';

export interface CampusVoiceProfileViewProps {
  mode: AppArea;
  /** Mostra a secção "Minhas sugestões". Por defeito só no modo `user` (a administração não publica sugestões). */
  showMySuggestions?: boolean;
}

/** Perfil partilhado por `/perfil` e `/admin/perfil`: dados da conta, "Editar conta", "Minhas sugestões" e "Terminar sessão". */
export function CampusVoiceProfileView({ mode, showMySuggestions = mode === 'user' }: CampusVoiceProfileViewProps) {
  const router = useRouter();
  const routes = ROUTES[mode];
  const user = useAsync(() => userService.getCurrentUser(), 'me');
  // `?saved=1` vem de "Editar conta". Lido no cliente (sem `useSearchParams`, para a página continuar estática).
  const saved = useAsync(async () => new URLSearchParams(window.location.search).has('saved'), 'saved');
  const [savedDismissed, setSavedDismissed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    setLoggingOut(true);
    await authService.logout();
    router.replace('/login');
  };

  return (
    <>
      <CampusVoicePageHeader title="Perfil" />

      <Box
        sx={{
          display: 'grid',
          gap: 4,
          alignItems: 'start',
          ...(showMySuggestions
            ? {
                gridTemplateColumns: { xs: '1fr', md: '260px minmax(0, 1fr)' },
                gridTemplateAreas: { xs: '"profile" "list" "logout"', md: '"profile list" "logout list"' },
                gridTemplateRows: { md: 'auto 1fr' },
              }
            : { gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 400px)' }, gridTemplateAreas: '"profile" "logout"' }),
        }}
      >
        <Box
          sx={{
            gridArea: 'profile',
            p: { md: 3 },
            bgcolor: { md: 'background.paper' },
            border: { md: 1 },
            borderColor: { md: 'divider' },
            borderRadius: { md: '16px' },
          }}
        >
          {user.loading && <CampusVoiceProfileHeaderSkeleton />}
          {user.error !== undefined && <CampusVoiceErrorState title="Não foi possível carregar o perfil" onRetry={user.reload} />}
          {user.data && (
            <CampusVoiceProfileHeader
              name={`${user.data.firstName} ${user.data.lastName}`}
              email={user.data.email}
              avatarUrl={user.data.avatarUrl}
              editHref={routes.editProfile}
              badge={user.data.role === 'admin' ? <CampusVoiceRoleChip role="admin" /> : undefined}
            />
          )}
        </Box>

        {showMySuggestions && <MySuggestionsSection />}

        <CampusVoiceSecondaryBtn
          fullWidth
          size="large"
          startIcon={<LogoutRounded />}
          onClick={logout}
          loading={loggingOut}
          sx={{ gridArea: 'logout' }}
        >
          Terminar sessão
        </CampusVoiceSecondaryBtn>
      </Box>

      <CampusVoiceToast
        message={saved.data && !savedDismissed ? 'Alterações guardadas' : null}
        severity="success"
        onClose={() => {
          setSavedDismissed(true);
          router.replace(routes.profile, { scroll: false });
        }}
      />
    </>
  );
}

/** "Minhas sugestões" (só utilizadores comuns), com votos otimistas. */
function MySuggestionsSection() {
  const mySuggestions = useAsync(() => userService.getMySuggestions(), 'mine');
  const voting = useSuggestionVoting(mySuggestions.data, (id, update) =>
    mySuggestions.setData((list) => updateSuggestionInList(list, id, update)),
  );

  return (
    <Stack spacing={2} component="section" aria-labelledby="minhas-sugestoes" sx={{ gridArea: 'list' }}>
      <CampusVoiceSectionTitle id="minhas-sugestoes">Minhas sugestões</CampusVoiceSectionTitle>
      <CampusVoiceSuggestionList
        suggestions={mySuggestions.data}
        loading={mySuggestions.loading}
        error={mySuggestions.error !== undefined}
        onRetry={mySuggestions.reload}
        onVote={voting.vote}
        pendingVoteIds={voting.pendingIds}
        skeletonCount={2}
        emptyTitle="Ainda não publicaste sugestões"
        emptyDescription="As sugestões que publicares aparecem aqui."
        emptyAction={
          <CampusVoicePrimaryBtn href={ROUTES.user.newSuggestion} startIcon={<AddRounded />} size="medium">
            Nova sugestão
          </CampusVoicePrimaryBtn>
        }
      />
      <CampusVoiceToast message={voting.error} onClose={voting.clearError} />
    </Stack>
  );
}
