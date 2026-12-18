import type { NotificationList, ReadNotificationResponse, UnreadNotificationsCount } from '@/types';
import { api } from './apiClient';

export const notificationsService = {
  /** As 50 mais recentes, com a contagem das por ler. */
  list: () => api.get<NotificationList>('/notifications'),

  unreadCount: () => api.get<UnreadNotificationsCount>('/notifications/unread-count'),

  markAsRead: (id: string) => api.post<ReadNotificationResponse>(`/notifications/${id}/read`),

  /** Devolve a lista atualizada. */
  markAllAsRead: () => api.post<NotificationList>('/notifications/read-all'),
};
