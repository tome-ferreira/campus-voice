import { Suspense } from 'react';
import { CampusVoiceSuggestionsView } from '@/components';

export default function HomePage() {
  return (
    <Suspense>
      <CampusVoiceSuggestionsView mode="user" />
    </Suspense>
  );
}
