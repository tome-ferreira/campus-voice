import { Suspense } from 'react';
import { CampusVoicePollsView } from '@/components';

export default function AdminPollsPage() {
  return (
    <Suspense>
      <CampusVoicePollsView mode="admin" />
    </Suspense>
  );
}
