'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import AddRounded from '@mui/icons-material/AddRounded';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  CampusVoiceErrorState,
  CampusVoicePageHeader,
  CampusVoicePrimaryBtn,
  CampusVoiceProfileHeader,
  CampusVoiceProfileHeaderSkeleton,
  CampusVoiceSecondaryBtn,
  CampusVoiceSectionTitle,
  CampusVoiceSuggestionList,
  CampusVoiceToast,
} from '@/components';
import { updateSuggestionInList } from '@/lib/suggestionVotes';
import { useAsync } from '@/lib/useAsync';
import { useSuggestionVoting } from '@/lib/useSuggestionVoting';
import { authService, userService } from '@/services';

export default function ProfilePage() {
  const router = useRouter();
  const user = useAsync(() => userService.getCurrentUser(), 'me');
  const mySuggestions = useAsync(() => userService.getMySuggestions(), 'mine');
  const voting = useSuggestionVoting(mySuggestions.data, (id, update) =>
    mySuggestions.setData((list) => updateSuggestionInList(list, id, update)),
  );
  // `?saved=1` vem de "Editar conta". Lido no cliente (sem `useSearchParams`, para a página continuar estática).
  const saved = useAsync(async () => new URLSearchParams(window.location.search).has('saved'), 'saved');
  const [savedDismissed, setSavedDismissed] = useState(false);
  const savedMessage = saved.data && !savedDismissed ? 'Alterações guardadas' : null;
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
          gridTemplateColumns: { xs: '1fr', md: '260px minmax(0, 1fr)' },
          gridTemplateAreas: { xs: '"profile" "list" "logout"', md: '"profile list" "logout list"' },
          gridTemplateRows: { md: 'auto 1fr' },
          alignItems: 'start',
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
              editHref="/perfil/editar"
            />
          )}
        </Box>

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
              <CampusVoicePrimaryBtn href="/sugestoes/nova" startIcon={<AddRounded />} size="medium">
                Nova sugestão
              </CampusVoicePrimaryBtn>
            }
          />
        </Stack>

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
        message={voting.error ?? savedMessage}
        severity={voting.error ? 'error' : 'success'}
        onClose={() => {
          if (voting.error) {
            voting.clearError();
            return;
          }
          setSavedDismissed(true);
          router.replace('/perfil', { scroll: false });
        }}
      />
    </>
  );
}
