'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { io } from 'socket.io-client';
import { notificationsService, userService } from '@/services';
import { API_BASE_URL } from '@/services/apiClient';
import { session } from '@/services/session';
import type { NewNotificationEvent, Notification, UnreadNotificationsCount } from '@/types';

type NotificationListener = (notification: Notification) => void;

export interface NotificationsContextValue extends UnreadNotificationsCount {
  /** Última notificação recebida com a app aberta (para o alerta); `null` depois de a fechar. */
  latest: Notification | null;
  dismissLatest: () => void;
  /** Substitui a contagem pela que a API devolveu (ex.: depois de marcar como lidas). */
  setUnread: (count: UnreadNotificationsCount) => void;
  /** Recebe cada notificação nova (ex.: a página de notificações). Devolve a função para cancelar. */
  subscribe: (listener: NotificationListener) => () => void;
}

const NO_COUNT: UnreadNotificationsCount = { unreadCount: 0, unreadCountLabel: '' };

const NotificationsContext = createContext<NotificationsContextValue>({
  ...NO_COUNT,
  latest: null,
  dismissLatest: () => undefined,
  setUnread: () => undefined,
  subscribe: () => () => undefined,
});

const ROLE_CHANGES: Notification['type'][] = ['role_promoted', 'role_demoted'];

// Quando o papel muda, a app passa para o layout da outra área e este provider é montado de novo:
// a notificação fica aqui para o alerta aparecer já na nova área.
let pendingLatest: Notification | null = null;

/**
 * Uma ligação ao socket para toda a área com sessão: a API entrega as notificações na sala do utilizador.
 * Usar dentro do `CampusVoiceAuthGuard` (sem sessão não liga).
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState<UnreadNotificationsCount>(NO_COUNT);
  const [latest, setLatest] = useState<Notification | null>(() => pendingLatest);
  const listeners = useRef(new Set<NotificationListener>());

  useEffect(() => {
    const token = session.getToken();
    if (!token) return;

    pendingLatest = null;
    let active = true;
    const loadCount = () =>
      notificationsService.unreadCount().then((c) => active && setCount(c), () => undefined);
    void loadCount();

    const socket = io(API_BASE_URL, { auth: { token } });

    socket.on('notification:new', (event: NewNotificationEvent) => {
      setCount({ unreadCount: event.unreadCount, unreadCountLabel: event.unreadCountLabel });
      setLatest(event.notification);
      listeners.current.forEach((listener) => listener(event.notification));
      // O papel mudou: a sessão guardada passa a ter o novo e o guard muda de área
      if (ROLE_CHANGES.includes(event.notification.type)) {
        pendingLatest = event.notification;
        userService.getCurrentUser().catch(() => undefined);
      }
    });

    // Marcadas como lidas (também noutro separador)
    socket.on('notifications:read', (c: UnreadNotificationsCount) => setCount(c));

    // Depois de uma falha de ligação podem ter chegado notificações
    socket.io.on('reconnect', () => void loadCount());

    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

  const dismissLatest = useCallback(() => setLatest(null), []);
  const subscribe = useCallback((listener: NotificationListener) => {
    listeners.current.add(listener);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);

  const value = useMemo(
    () => ({ ...count, latest, dismissLatest, setUnread: setCount, subscribe }),
    [count, latest, dismissLatest, subscribe],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export const useNotifications = () => useContext(NotificationsContext);
