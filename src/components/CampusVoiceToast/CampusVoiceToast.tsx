'use client';

import Alert, { type AlertColor } from '@mui/material/Alert';
import Snackbar, { type SnackbarProps } from '@mui/material/Snackbar';
import { LAYOUT } from '@/theme/layout';

export type CampusVoiceToastProps = Omit<SnackbarProps, 'message' | 'children' | 'onClose'> & {
  message: string | null;
  severity?: AlertColor;
  onClose: () => void;
};

/** Mensagem temporária (ex.: "Não foi possível guardar o teu voto"). Fica acima da bottom nav. */
export function CampusVoiceToast({ message, severity = 'error', onClose, sx, ...rest }: CampusVoiceToastProps) {
  return (
    <Snackbar
      open={Boolean(message)}
      autoHideDuration={4000}
      onClose={(_, reason) => reason !== 'clickaway' && onClose()}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      sx={[{ bottom: { xs: LAYOUT.bottomNavHeight + 16, md: 24 } }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      <Alert severity={severity} variant="filled" onClose={onClose} sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
}
