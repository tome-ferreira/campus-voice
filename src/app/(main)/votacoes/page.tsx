'use client';

import Box from '@mui/material/Box';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { CampusVoicePageHeader, CampusVoicePollList, CampusVoiceSortSelect } from '@/components';
import { POLL_SORT_OPTIONS, parseOptionParam } from '@/lib/listParams';
import { useAsync } from '@/lib/useAsync';
import { pollsService } from '@/services';
import type { PollSort } from '@/types';

function PollsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sort = parseOptionParam(searchParams.get('sort'), POLL_SORT_OPTIONS);
  const polls = useAsync(() => pollsService.list(sort), sort);

  const changeSort = (value: PollSort) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', value);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <>
      <CampusVoicePageHeader title="Votações" />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <CampusVoiceSortSelect options={POLL_SORT_OPTIONS} value={sort} onChange={changeSort} />
      </Box>
      <CampusVoicePollList
        polls={polls.data}
        loading={polls.loading}
        error={polls.error !== undefined}
        onRetry={polls.reload}
      />
    </>
  );
}

export default function PollsPage() {
  return (
    <Suspense>
      <PollsContent />
    </Suspense>
  );
}
