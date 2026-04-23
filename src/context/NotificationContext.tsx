import React, { useState, useCallback } from 'react'
import type { Notification, NotificationFilter } from '../types/notification'
import notificationService from '../services/notificationService';
import { NotificationContext } from '../context/notificationContextDefinition';
import type { NotificationContextType } from '../context/notificationContextDefinition';

interface NotificationProviderProps {
  children: React.ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [currentFilter, setCurrentFilter] = useState<NotificationFilter['type']>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const fetchNotifications = useCallback(
    async (userId: string) => {
      setLoading(true);
      setError(null);
      try {
        const notifs = await notificationService.getNotifications(userId);
        setNotifications(notifs);

        // Calculate unread count
        const unread = notifs.filter((n) => !n.isRead).length;
        setUnreadCount(unread);

        // Apply current filter
        await applyFilter(notifs, currentFilter);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch notifications';
        setError(message);
        console.error('Error fetching notifications:', err);
      } finally {
        setLoading(false);
      }
    },
    [currentFilter]
  );

  const applyFilter = async (
    notifs: Notification[],
    filterType: NotificationFilter['type']
  ) => {
    if (filterType === 'all') {
      setFilteredNotifications(notifs);
    } else if (filterType === 'unread') {
      setFilteredNotifications(notifs.filter((n) => !n.isRead));
    } else if (filterType === 'read') {
      setFilteredNotifications(notifs.filter((n) => n.isRead));
    } else {
      // Filter by type (info, success, warning, error, reservation, timeslot)
      setFilteredNotifications(notifs.filter((n) => n.type === filterType));
    }
  };

  const markAsRead = useCallback(
    async (notificationId: string) => {
      try {
        setError(null);
        await notificationService.markAsRead(notificationId);

        // Update local state
        const updatedNotifications = notifications.map((n) =>
          n.id === notificationId ? { ...n, isRead: true } : n
        );
        setNotifications(updatedNotifications);

        // Update unread count
        const unread = updatedNotifications.filter((n) => !n.isRead).length;
        setUnreadCount(unread);

        // Reapply filter
        await applyFilter(updatedNotifications, currentFilter);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to mark notification as read';
        setError(message);
        console.error('Error marking notification as read:', err);
      }
    },
    [notifications, currentFilter]
  );

  const markAllAsRead = useCallback(
    async (userId: string) => {
      try {
        setError(null);
        await notificationService.markAllAsRead(userId);

        // Update local state
        const updatedNotifications = notifications.map((n) => ({
          ...n,
          isRead: true,
        }));
        setNotifications(updatedNotifications);
        setUnreadCount(0);

        // Reapply filter
        await applyFilter(updatedNotifications, currentFilter);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to mark all as read';
        setError(message);
        console.error('Error marking all as read:', err);
      }
    },
    [notifications, currentFilter]
  );

  const markAsUnread = useCallback(
    async (notificationId: string) => {
      try {
        setError(null);
        await notificationService.markAsUnread(notificationId);

        // Update local state
        const updatedNotifications = notifications.map((n) =>
          n.id === notificationId ? { ...n, isRead: false } : n
        );
        setNotifications(updatedNotifications);

        // Update unread count
        const unread = updatedNotifications.filter((n) => !n.isRead).length;
        setUnreadCount(unread);

        // Reapply filter
        await applyFilter(updatedNotifications, currentFilter);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to mark notification as unread';
        setError(message);
        console.error('Error marking notification as unread:', err);
      }
    },
    [notifications, currentFilter]
  );

  const setFilter = useCallback(
    async (filterType: NotificationFilter['type']) => {
      setCurrentFilter(filterType);
      await applyFilter(notifications, filterType);
    },
    [notifications]
  );

  const deleteNotification = useCallback(
    async (notificationId: string) => {
      try {
        setError(null);
        await notificationService.deleteNotification(notificationId);

        // Update local state
        const updatedNotifications = notifications.filter((n) => n.id !== notificationId);
        setNotifications(updatedNotifications);

        // Update unread count
        const unread = updatedNotifications.filter((n) => !n.isRead).length;
        setUnreadCount(unread);

        // Reapply filter
        await applyFilter(updatedNotifications, currentFilter);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete notification';
        setError(message);
        console.error('Error deleting notification:', err);
      }
    },
    [notifications, currentFilter]
  );

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    filteredNotifications,
    currentFilter,
    loading,
    error,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    markAsUnread,
    setFilter,
    deleteNotification,
    clearError,
  };

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  );
};
