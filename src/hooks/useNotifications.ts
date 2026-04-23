import { useContext } from 'react';
import { NotificationContext } from '../context/notificationContextDefinition'
import type { NotificationContextType } from '../context/notificationContextDefinition'

export const useNotifications = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
