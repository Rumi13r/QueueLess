export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'reservation' | 'timeslot';
export type NotificationMetadata = Record<string, unknown>;

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
  actionUrl?: string;
  metadata?: NotificationMetadata;
}

export interface NotificationFilter {
  type?: 'all' | 'unread' | 'read' | NotificationType;
}