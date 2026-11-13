import { Suspense } from 'react';
import { CampusVoicePollsView } from '@/components';

export default function PollsPage() {
  return (
    <Suspense>
      <CampusVoicePollsView mode="user" />
    </Suspense>
  );
}
