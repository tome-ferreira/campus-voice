'use client';

import { useEffect } from 'react';
import { CampusVoiceAuthLayout, CampusVoiceErrorState } from '@/components';

export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <CampusVoiceAuthLayout title="Algo correu mal">
      <CampusVoiceErrorState title="Ocorreu um erro inesperado" description="Tenta novamente dentro de momentos." onRetry={retry} />
    </CampusVoiceAuthLayout>
  );
}
