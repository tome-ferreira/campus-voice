export type NotificationType =
  | 'comment'
  | 'reply'
  | 'score_positive'
  | 'score_negative'
  | 'suggestion_deleted'
  | 'suggestion_applied'
  | 'poll_opened'
  | 'poll_closed'
  | 'role_promoted'
  | 'role_demoted';

/** Para onde a notificação leva (`null` se já não houver nada para abrir). */
export interface NotificationTarget {
  type: 'suggestion' | 'poll';
  id: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  /** Título curto, ex.: "Novo comentário". */
  title: string;
  /** Texto completo, ex.: "Rita Costa comentou a tua sugestão «Micro-ondas na cantina»." */
  message: string;
  /** ISO 8601 */
  createdAt: string;
  /** "Há 15 minutos" */
  createdAtLabel: string;
  isRead: boolean;
  target: NotificationTarget | null;
}

export interface UnreadNotificationsCount {
  unreadCount: number;
  /** "3 notificações por ler" / "Sem notificações por ler" */
  unreadCountLabel: string;
}

/** `GET /notifications`: as mais recentes primeiro. */
export interface NotificationList extends UnreadNotificationsCount {
  notifications: Notification[];
}

/** `POST /notifications/:id/read` */
export interface ReadNotificationResponse extends UnreadNotificationsCount {
  notification: Notification;
}

/** Evento `notification:new` do socket. */
export interface NewNotificationEvent extends UnreadNotificationsCount {
  notification: Notification;
}
