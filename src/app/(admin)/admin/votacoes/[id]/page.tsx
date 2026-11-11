import { Suspense } from 'react';
import { CampusVoiceDetailSkeleton, CampusVoicePollDetailView } from '@/components';

export default function AdminPollDetailPage() {
  return (
    <Suspense fallback={<CampusVoiceDetailSkeleton lines={3} blocks={3} />}>
      <CampusVoicePollDetailView mode="admin" />
    </Suspense>
  );
}
