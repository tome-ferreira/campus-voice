'use client';

import type { AlertColor } from '@mui/material/Alert';
import { useCallback, useMemo, useState } from 'react';

interface ToastState {
  message: string;
  severity: AlertColor;
}

/** Estado de um `CampusVoiceToast`: `<CampusVoiceToast {...toast.props} />`. */
export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);
  const success = useCallback((message: string) => setToast({ message, severity: 'success' }), []);
  const error = useCallback((message: string) => setToast({ message, severity: 'error' }), []);
  const close = useCallback(() => setToast(null), []);

  return useMemo(
    () => ({
      success,
      error,
      close,
      props: { message: toast?.message ?? null, severity: toast?.severity, onClose: close },
    }),
    [toast, success, error, close],
  );
}
