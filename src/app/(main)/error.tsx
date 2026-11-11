'use client';

import { useEffect } from 'react';
import { CampusVoiceErrorState } from '@/components';

export default function MainError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <CampusVoiceErrorState
      title="Algo correu mal"
      description="Ocorreu um erro inesperado ao mostrar esta página."
      onRetry={retry}
      sx={{ mt: 4 }}
    />
  );
}
