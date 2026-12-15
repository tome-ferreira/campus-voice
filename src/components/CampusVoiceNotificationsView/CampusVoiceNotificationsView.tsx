'use client';

import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DoneAllRounded from '@mui/icons-material/DoneAllRounded';
import NotificationsNoneRounded from '@mui/icons-material/NotificationsNoneRounded';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useNotifications } from '@/lib/notifications';
import { notificationHref, type AppArea } from '@/lib/routes';
import { useAsync } from '@/lib/useAsync';
import { useToast } from '@/lib/useToast';
import { notificationsService } from '@/services';
import type { Notification } from '@/types';
import { CampusVoiceEmptyState } from '../CampusVoiceEmptyState';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoiceNotificationItem } from '../CampusVoiceNotificationItem';
import { CampusVoicePageHeader } from '../CampusVoicePageHeader';
import { CampusVoiceSecondaryBtn } from '../CampusVoiceSecondaryBtn';
import { CampusVoiceToast } from '../CampusVoiceToast';

export interface CampusVoiceNotificationsViewProps {
  /** Área onde abrem as sugestões e votações das notificações. */
  mode: AppArea;
}

/** Página de notificações partilhada por `/notificacoes` e `/admin/notificacoes`. */
export function CampusVoiceNotificationsView({ mode }: CampusVoiceNotificationsViewProps) {
  const router = useRouter();
  // A contagem vem do contexto: inclui as que chegam pelo socket com a página aberta
  const { subscribe, setUnread, unreadCountLabel } = useNotifications();
  const list = useAsync(() => notificationsService.list());
  const { setData } = list;
  const [markingAll, setMarkingAll] = useState(false);
  const toast = useToast();

  // As que chegam com a página aberta entram no topo da lista
  useEffect(
    () =>
      subscribe((notification) =>
        setData((current) => ({
          ...current,
          notifications: [notification, ...current.notifications.filter((n) => n.id !== notification.id)],
        })),
      ),
    [subscribe, setData],
  );

  const replace = (updated: Notification) =>
    setData((current) => ({
      ...current,
      notifications: current.notifications.map((n) => (n.id === updated.id ? updated : n)),
    }));

  const open = async (notification: Notification) => {
    const href = notificationHref(notification.target, mode);
    if (!notification.isRead) {
      try {
        const result = await notificationsService.markAsRead(notification.id);
        replace(result.notification);
        setUnread(result);
      } catch {
        if (!href) toast.error('Não foi possível marcar a notificação como lida.');
      }
    }
    if (href) router.push(href);
  };

  const markAll = async () => {
    setMarkingAll(true);
    try {
      const result = await notificationsService.markAllAsRead();
      setData(() => result);
      setUnread(result);
    } catch {
      toast.error('Não foi possível marcar as notificações como lidas.');
    } finally {
      setMarkingAll(false);
    }
  };

  const data = list.data;
  const hasUnread = data?.notifications.some((n) => !n.isRead) ?? false;

  return (
    <>
      <CampusVoicePageHeader
        title="Notificações"
        actions={
          hasUnread && (
            <CampusVoiceSecondaryBtn size="small" startIcon={<DoneAllRounded />} onClick={markAll} loading={markingAll}>
              Marcar todas como lidas
            </CampusVoiceSecondaryBtn>
          )
        }
      />
      {list.loading ? (
        <Stack spacing={1.5} aria-busy="true" aria-label="A carregar notificações">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} variant="rounded" height={92} sx={{ borderRadius: '16px' }} />
          ))}
        </Stack>
      ) : list.error !== undefined || !data ? (
        <CampusVoiceErrorState title="Não foi possível carregar as notificações" onRetry={list.reload} />
      ) : data.notifications.length === 0 ? (
        <CampusVoiceEmptyState
          icon={<NotificationsNoneRounded />}
          title="Sem notificações"
          description="Quando houver novidades sobre as tuas sugestões, comentários ou votações, aparecem aqui."
        />
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }} aria-live="polite">
            {unreadCountLabel || data.unreadCountLabel}
          </Typography>
          <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {data.notifications.map((notification) => (
              <li key={notification.id}>
                <CampusVoiceNotificationItem notification={notification} onClick={() => void open(notification)} />
              </li>
            ))}
          </Stack>
        </>
      )}
      <CampusVoiceToast {...toast.props} />
    </>
  );
}
