'use client';

import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import AddRounded from '@mui/icons-material/AddRounded';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import {
  CampusVoicePageHeader,
  CampusVoicePrimaryBtn,
  CampusVoiceSectionTitle,
  CampusVoiceSortSelect,
  CampusVoiceSuggestionList,
  CampusVoiceToast,
} from '@/components';
import { SUGGESTION_SORT_OPTIONS, parseSortParam } from '@/lib/sortParams';
import { updateSuggestionInList } from '@/lib/suggestionVotes';
import { useAsync } from '@/lib/useAsync';
import { useSuggestionVoting } from '@/lib/useSuggestionVoting';
import { suggestionsService, userService } from '@/services';
import type { SuggestionSort } from '@/types';

function HomeContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sort = parseSortParam(searchParams.get('sort'), SUGGESTION_SORT_OPTIONS);

  const user = useAsync(() => userService.getCurrentUser(), 'me');
  const suggestions = useAsync(() => suggestionsService.list(sort), sort);
  const voting = useSuggestionVoting(suggestions.data, (id, update) =>
    suggestions.setData((list) => updateSuggestionInList(list, id, update)),
  );

  const changeSort = (value: SuggestionSort) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', value);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <>
      <CampusVoicePageHeader
        title={user.data ? `Olá ${user.data.firstName}` : <Skeleton width={160} aria-label="A carregar" />}
      />

      <Stack spacing={3}>
        {/* só em mobile: em desktop o botão "Nova sugestão" está na navegação lateral */}
        <CampusVoicePrimaryBtn
          href="/sugestoes/nova"
          startIcon={<AddRounded />}
          fullWidth
          sx={{ display: { md: 'none' } }}
        >
          Nova sugestão
        </CampusVoicePrimaryBtn>

        <Stack spacing={2}>
          <CampusVoiceSectionTitle
            action={<CampusVoiceSortSelect options={SUGGESTION_SORT_OPTIONS} value={sort} onChange={changeSort} />}
          >
            Sugestões
          </CampusVoiceSectionTitle>

          <CampusVoiceSuggestionList
            suggestions={suggestions.data}
            loading={suggestions.loading}
            error={Boolean(suggestions.error)}
            onRetry={suggestions.reload}
            onVote={voting.vote}
            pendingVoteIds={voting.pendingIds}
          />
        </Stack>
      </Stack>

      <CampusVoiceToast message={voting.error} onClose={voting.clearError} />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense>
      <HomeContent />
    </Suspense>
  );
}
