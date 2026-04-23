import React, { useEffect } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import type { NotificationType } from '../types/notification'
import './NotificationsPanel.css';

interface NotificationsPanelProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({
  userId,
  isOpen,
  onClose,
}) => {
  const {
    filteredNotifications,
    currentFilter,
    loading,
    error,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    setFilter,
    deleteNotification,
    clearError,
  } = useNotifications();

  useEffect(() => {
    if (isOpen) {
      fetchNotifications(userId).catch((err) => console.error('Error fetching:', err));
    }
  }, [isOpen, userId, fetchNotifications]);

  const notificationTypes: Array<'all' | 'unread' | 'read' | NotificationType> = [
    'all',
    'unread',
    'read',
    'info',
    'success',
    'warning',
    'error',
    'reservation',
    'timeslot',
  ];

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'info':
        return '🔵';
      case 'success':
        return '✅';
      case 'warning':
        return '⚠️';
      case 'error':
        return '❌';
      case 'reservation':
        return '📅';
      case 'timeslot':
        return '⏰';
      default:
        return '📢';
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="notifications-panel-overlay" onClick={onClose}>
      <div className="notifications-panel" onClick={(e) => e.stopPropagation()}>
        <div className="notifications-header">
          <h2>Известия</h2>
          <button className="close-btn" onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        {error && (
          <div className="notification-error">
            <p>{error}</p>
            <button onClick={clearError} className="error-dismiss">
              Затвори
            </button>
          </div>
        )}

        {unreadCount > 0 && (
          <div className="notifications-actions">
            <button
              onClick={() => markAllAsRead(userId)}
              className="btn-action"
              title="Mark all as read"
            >
              Маркирай всички като прочетени
            </button>
          </div>
        )}

        <div className="notifications-filters">
          <label>Филтър:</label>
          <div className="filter-buttons">
            {notificationTypes.map((type) => (
              <button
                key={type}
                className={`filter-btn ${currentFilter === type ? 'active' : ''}`}
                onClick={() => setFilter(type)}
              >
                {type === 'all' && 'Всички'}
                {type === 'unread' && 'Непрочетени'}
                {type === 'read' && 'Прочетени'}
                {type === 'info' && 'Информация'}
                {type === 'success' && 'Успех'}
                {type === 'warning' && 'Внимание'}
                {type === 'error' && 'Грешка'}
                {type === 'reservation' && 'Резервация'}
                {type === 'timeslot' && 'Слот'}
              </button>
            ))}
          </div>
        </div>

        <div className="notifications-list">
          {loading ? (
            <div className="loading">Зареждане...</div>
          ) : filteredNotifications.length === 0 ? (
            <div className="empty-state">
              <p>Няма известия</p>
            </div>
          ) : (
            <ul>
              {filteredNotifications.map((notification) => (
                <li
                  key={notification.id}
                  className={`notification-item ${notification.isRead ? 'read' : 'unread'}`}
                >
                  <div className="notification-icon">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="notification-content">
                    <h3>{notification.title}</h3>
                    <p>{notification.message}</p>
                    <span className="notification-time">
                      {new Date(notification.createdAt).toLocaleString('bg-BG')}
                    </span>
                  </div>
                  <div className="notification-actions">
                    <button
                      onClick={() =>
                        notification.isRead
                          ? markAsUnread(notification.id)
                          : markAsRead(notification.id)
                      }
                      className="action-btn"
                      title={notification.isRead ? 'Mark as unread' : 'Mark as read'}
                    >
                      {notification.isRead ? '↙️' : '✓'}
                    </button>
                    <button
                      onClick={() => deleteNotification(notification.id)}
                      className="action-btn delete"
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPanel;
