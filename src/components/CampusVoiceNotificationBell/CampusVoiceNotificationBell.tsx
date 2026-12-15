'use client';

import NextLink from 'next/link';
import Badge from '@mui/material/Badge';
import IconButton, { type IconButtonProps } from '@mui/material/IconButton';
import NotificationsNoneRounded from '@mui/icons-material/NotificationsNoneRounded';
import NotificationsRounded from '@mui/icons-material/NotificationsRounded';

export type CampusVoiceNotificationBellProps = Omit<IconButtonProps, 'aria-label' | 'children' | 'href'> & {
  /** Página de notificações. */
  href: string;
  unreadCount: number;
  /** Da API, ex.: "3 notificações por ler". */
  unreadCountLabel?: string;
};

/** Sino que leva à página de notificações, com o número das por ler. */
export function CampusVoiceNotificationBell({
  href,
  unreadCount,
  unreadCountLabel,
  ...rest
}: CampusVoiceNotificationBellProps) {
  const hasUnread = unreadCount > 0;
  return (
    <IconButton
      component={NextLink}
      href={href}
      aria-label={unreadCountLabel ? `Notificações (${unreadCountLabel})` : 'Notificações'}
      {...rest}
    >
      <Badge
        badgeContent={unreadCount}
        max={99}
        color="primary"
        overlap="circular"
        sx={{ '& .MuiBadge-badge': { fontWeight: 700, border: 2, borderColor: 'background.default' } }}
      >
        {hasUnread ? <NotificationsRounded /> : <NotificationsNoneRounded />}
      </Badge>
    </IconButton>
  );
}
