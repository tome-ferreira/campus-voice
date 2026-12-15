import ButtonBase from '@mui/material/ButtonBase';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { tokens } from '@/theme/tokens';
import type { Notification } from '@/types';
import { CampusVoiceNotificationIcon } from '../CampusVoiceNotificationIcon';

export type CampusVoiceNotificationItemProps = {
  notification: Notification;
  onClick: () => void;
};

/** Uma notificação da lista. As por ler têm fundo amarelo claro e um ponto. */
export function CampusVoiceNotificationItem({ notification, onClick }: CampusVoiceNotificationItemProps) {
  const unread = !notification.isRead;
  return (
    <ButtonBase
      onClick={onClick}
      aria-label={`${notification.title}. ${notification.message} ${notification.createdAtLabel}${unread ? '. Por ler' : ''}`}
      sx={{
        width: '100%',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        p: 2,
        textAlign: 'left',
        borderRadius: '16px',
        border: 1,
        borderColor: unread ? 'primary.light' : 'divider',
        bgcolor: unread ? tokens.primary[50] : 'background.paper',
        '&:hover': { borderColor: unread ? 'primary.main' : 'ink.200' },
        '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
      }}
    >
      <Box
        sx={{
          flexShrink: 0,
          width: 40,
          height: 40,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          bgcolor: unread ? 'primary.main' : 'neutral.100',
          color: unread ? 'primary.contrastText' : 'text.secondary',
        }}
      >
        <CampusVoiceNotificationIcon type={notification.type} fontSize="small" />
      </Box>
      <Stack spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" component="p" sx={{ fontWeight: unread ? 700 : 600 }}>
          {notification.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {notification.message}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {notification.createdAtLabel}
        </Typography>
      </Stack>
      {unread && (
        <Box aria-hidden sx={{ flexShrink: 0, mt: 0.75, width: 10, height: 10, borderRadius: '50%', bgcolor: 'primary.dark' }} />
      )}
    </ButtonBase>
  );
}
