import { Suspense } from 'react';
import { CampusVoiceDetailSkeleton, CampusVoicePollDetailView } from '@/components';

export default function PollDetailPage() {
  // `useParams()` só é conhecido em runtime: <Suspense> deixa o resto da rota ser pré-renderizado
  return (
    <Suspense fallback={<CampusVoiceDetailSkeleton lines={3} blocks={3} />}>
      <CampusVoicePollDetailView mode="user" />
    </Suspense>
  );
}
