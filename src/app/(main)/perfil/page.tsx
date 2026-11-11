'use client';

import Skeleton from '@mui/material/Skeleton';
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
  const [info, setInfo] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    setLoggingOut(true);
    await authService.logout();
    router.replace('/login');
  };

  return (
    <>
      <CampusVoicePageHeader title="Perfil" />

      <Stack spacing={4}>
        {user.loading && (
          <Stack spacing={1.5} sx={{ alignItems: 'center' }} aria-busy="true" aria-label="A carregar perfil">
            <Skeleton variant="circular" width={88} height={88} />
            <Skeleton variant="text" width={160} sx={{ fontSize: '1.25rem' }} />
            <Skeleton variant="text" width={200} />
          </Stack>
        )}
        {user.error !== undefined && <CampusVoiceErrorState title="Não foi possível carregar o perfil" onRetry={user.reload} />}
        {user.data && (
          <CampusVoiceProfileHeader
            name={`${user.data.firstName} ${user.data.lastName}`}
            email={user.data.email}
            avatarUrl={user.data.avatarUrl}
            // TODO: página "Editar conta" (ainda não há mockup)
            onEdit={() => setInfo('A edição de conta ainda não está disponível.')}
          />
        )}

        <Stack spacing={2} component="section" aria-labelledby="minhas-sugestoes">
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

        <CampusVoiceSecondaryBtn fullWidth size="large" startIcon={<LogoutRounded />} onClick={logout} loading={loggingOut}>
          Terminar sessão
        </CampusVoiceSecondaryBtn>
      </Stack>

      <CampusVoiceToast
        message={voting.error ?? info}
        severity={voting.error ? 'error' : 'info'}
        onClose={() => (voting.error ? voting.clearError() : setInfo(null))}
      />
    </>
  );
}
