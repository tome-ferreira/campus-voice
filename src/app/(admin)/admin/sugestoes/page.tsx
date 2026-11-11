import { Suspense } from 'react';
import { CampusVoiceSuggestionsView } from '@/components';

export default function AdminSuggestionsPage() {
  return (
    <Suspense>
      <CampusVoiceSuggestionsView mode="admin" />
    </Suspense>
  );
}
