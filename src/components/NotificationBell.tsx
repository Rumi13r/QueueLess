import React, { useState, useEffect } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import './NotificationBell.css';

interface NotificationBellProps {
  userId: string;
  onBellClick?: () => void;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ userId, onBellClick }) => {
  const { unreadCount, fetchNotifications } = useNotifications();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadNotifications = async () => {
      setIsLoading(true);
      try {
        await fetchNotifications(userId);
      } catch (err) {
        console.error('Error loading notifications:', err);
      } finally {
        setIsLoading(false);
      }
    };

    // Load notifications when component mounts and every 30 seconds
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);

    return () => clearInterval(interval);
  }, [userId, fetchNotifications]);

  const handleBellClick = () => {
    onBellClick?.();
  };

  return (
    <button
      className="notification-bell"
      onClick={handleBellClick}
      title={`${unreadCount} unread notifications`}
      aria-label="Notifications"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {unreadCount > 0 && (
        <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
      )}
      {isLoading && <span className="notification-loading" />}
    </button>
  );
};

export default NotificationBell;
