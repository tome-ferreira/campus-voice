import { Suspense } from 'react';
import { CampusVoiceDetailSkeleton, CampusVoiceSuggestionDetailView } from '@/components';

export default function AdminSuggestionDetailPage() {
  return (
    <Suspense fallback={<CampusVoiceDetailSkeleton />}>
      <CampusVoiceSuggestionDetailView mode="admin" />
    </Suspense>
  );
}
