'use client';

import Box, { type BoxProps } from '@mui/material/Box';
import { NAV_CONFIGS } from '@/lib/navigation';
import { useNotifications } from '@/lib/notifications';
import { notificationHref, ROUTES, type AppArea } from '@/lib/routes';
import { notificationsService } from '@/services';
import { LAYOUT } from '@/theme/layout';
import { CampusVoiceBottomNav } from '../CampusVoiceBottomNav';
import { CampusVoiceNotificationAlert } from '../CampusVoiceNotificationAlert';
import { CampusVoiceNotificationBell } from '../CampusVoiceNotificationBell';
import { CampusVoiceSideNav } from '../CampusVoiceSideNav';
import { CampusVoiceTopBar } from '../CampusVoiceTopBar';

const contentWidth = { maxWidth: { xs: LAYOUT.maxWidth, md: LAYOUT.desktopMaxWidth + 64 }, mx: 'auto', px: { xs: 2, md: 4 } };

export type CampusVoiceAppShellProps = BoxProps & {
  /** Escolhe a navegação: utilizador (Início / Votações / Perfil) ou administração. */
  variant?: AppArea;
};

export function CampusVoiceAppShell({ variant = 'user', children, sx, ...rest }: CampusVoiceAppShellProps) {
  const nav = NAV_CONFIGS[variant];
  const notifications = useNotifications();
  const { latest, dismissLatest, setUnread } = notifications;
  const openLatest = () => {
    if (latest) notificationsService.markAsRead(latest.id).then(setUnread, () => undefined);
    dismissLatest();
  };
  return (
    <>
      <CampusVoiceSideNav {...nav} />
      <Box sx={{ pl: { md: `${LAYOUT.sideNavWidth}px` } }}>
        <CampusVoiceTopBar
          homeHref={nav.homeHref}
          sx={{ ...contentWidth, pt: { md: 1 } }}
          actions={
            <CampusVoiceNotificationBell
              href={ROUTES[variant].notifications}
              unreadCount={notifications.unreadCount}
              unreadCountLabel={notifications.unreadCountLabel}
            />
          }
        />
        <Box
          component="main"
          sx={[
            {
              ...contentWidth,
              minHeight: '100dvh',
              pt: { xs: 1, md: 2 },
              pb: {
                xs: `calc(${LAYOUT.bottomNavHeight}px + 32px + env(safe-area-inset-bottom))`,
                md: 6,
              },
            },
            ...(Array.isArray(sx) ? sx : [sx]),
          ]}
          {...rest}
        >
          {children}
        </Box>
      </Box>
      <CampusVoiceBottomNav items={nav.items} />
      <CampusVoiceNotificationAlert
        notification={latest}
        href={latest ? notificationHref(latest.target, variant) : null}
        onOpen={openLatest}
        onClose={dismissLatest}
      />
    </>
  );
}
