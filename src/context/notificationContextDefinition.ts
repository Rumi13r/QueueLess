import { createContext } from 'react';
import type { Notification, NotificationFilter } from '../types/notification';

export interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  filteredNotifications: Notification[];
  currentFilter: NotificationFilter['type'];
  loading: boolean;
  error: string | null;
  fetchNotifications: (userId: string) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: (userId: string) => Promise<void>;
  markAsUnread: (notificationId: string) => Promise<void>;
  setFilter: (filterType: NotificationFilter['type']) => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  clearError: () => void;
}

export const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);
