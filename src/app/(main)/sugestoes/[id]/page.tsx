import { Suspense } from 'react';
import { CampusVoiceDetailSkeleton, CampusVoiceSuggestionDetailView } from '@/components';

export default function SuggestionDetailPage() {
  return (
    <Suspense fallback={<CampusVoiceDetailSkeleton />}>
      <CampusVoiceSuggestionDetailView mode="user" />
    </Suspense>
  );
}
