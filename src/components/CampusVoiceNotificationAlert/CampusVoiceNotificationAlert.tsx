'use client';

import NextLink from 'next/link';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import CloseRounded from '@mui/icons-material/CloseRounded';
import Snackbar, { type SnackbarProps } from '@mui/material/Snackbar';
import type { Notification } from '@/types';
import { CampusVoiceNotificationIcon } from '../CampusVoiceNotificationIcon';

export type CampusVoiceNotificationAlertProps = Omit<SnackbarProps, 'message' | 'children' | 'onClose' | 'open'> & {
  /** Notificação a mostrar; `null` esconde o alerta. */
  notification: Notification | null;
  /** Página da notificação (botão "Ver"); `null` não mostra o botão. */
  href: string | null;
  /** Ao carregar em "Ver" (ex.: marcar como lida). */
  onOpen?: () => void;
  onClose: () => void;
};

/** Alerta de notificação nova que chega com a app aberta. Aparece no topo para não tapar os toasts nem a navegação. */
export function CampusVoiceNotificationAlert({
  notification,
  href,
  onOpen,
  onClose,
  sx,
  ...rest
}: CampusVoiceNotificationAlertProps) {
  return (
    <Snackbar
      // Uma notificação nova substitui a anterior e recomeça a contagem
      key={notification?.id}
      open={Boolean(notification)}
      autoHideDuration={6000}
      onClose={(_, reason) => reason !== 'clickaway' && onClose()}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={[{ top: { xs: 64, md: 24 }, maxWidth: { md: 400 } }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      {notification ? (
        <Alert
          severity="info"
          variant="outlined"
          icon={<CampusVoiceNotificationIcon type={notification.type} fontSize="inherit" />}
          // Com `action` a MUI não mostra o botão de fechar: vai junto com o "Ver"
          action={
            <>
              {href && (
                <Button component={NextLink} href={href} onClick={onOpen} size="small" color="inherit">
                  Ver
                </Button>
              )}
              <IconButton aria-label="Fechar" size="small" color="inherit" onClick={onClose}>
                <CloseRounded fontSize="small" />
              </IconButton>
            </>
          }
          sx={{
            width: '100%',
            bgcolor: 'background.paper',
            borderRadius: '16px',
            boxShadow: 4,
            alignItems: 'flex-start',
            '& .MuiAlert-action': { alignSelf: 'center', pt: 0 },
          }}
        >
          <AlertTitle sx={{ fontWeight: 700, mb: 0.25 }}>{notification.title}</AlertTitle>
          {notification.message}
        </Alert>
      ) : undefined}
    </Snackbar>
  );
}
