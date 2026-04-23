import { db } from '../firebase/firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import type { Notification, NotificationMetadata, NotificationType } from '../types/notification'

class NotificationService {
  private notificationsCollection = 'notifications';

  private convertDocToNotification(
    docSnapshot: QueryDocumentSnapshot<DocumentData>
  ): Notification {
    const data = docSnapshot.data();

    return {
      id: docSnapshot.id,
      userId: data.userId,
      title: data.title,
      message: data.message,
      type: data.type,
      isRead: data.isRead,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
      actionUrl: data.actionUrl,
      metadata: data.metadata,
    } as Notification;
  }

  /**
   * 7.1 - Create a notification
   */
  async createNotification(
    userId: string,
    title: string,
    message: string,
    type: NotificationType,
    actionUrl?: string,
    metadata?: NotificationMetadata
  ): Promise<string> {
    try {
      const now = new Date();
      const notification = {
        userId,
        title,
        message,
        type,
        isRead: false,
        createdAt: Timestamp.fromDate(now),
        updatedAt: Timestamp.fromDate(now),
        actionUrl: actionUrl || null,
        metadata: metadata || {},
      };

      const docRef = await addDoc(
        collection(db, this.notificationsCollection),
        notification
      );
      return docRef.id;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw new Error('Failed to create notification');
    }
  }

  /**
   * 7.1 - Get all notifications for a user
   */
  async getNotifications(userId: string): Promise<Notification[]> {
    try {
      const q = query(
        collection(db, this.notificationsCollection),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) =>
        this.convertDocToNotification(doc as QueryDocumentSnapshot<DocumentData>)
      );
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw new Error('Failed to fetch notifications');
    }
  }

  /**
   * 7.1 - Get unread notifications count for a user
   */
  async getUnreadCount(userId: string): Promise<number> {
    try {
      const q = query(
        collection(db, this.notificationsCollection),
        where('userId', '==', userId),
        where('isRead', '==', false)
      );

      const snapshot = await getDocs(q);
      return snapshot.size;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      throw new Error('Failed to fetch unread count');
    }
  }

  /**
   * 7.2 - Mark a notification as read
   */
  async markAsRead(notificationId: string): Promise<void> {
    try {
      const notifRef = doc(db, this.notificationsCollection, notificationId);
      await updateDoc(notifRef, {
        isRead: true,
        updatedAt: Timestamp.fromDate(new Date()),
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw new Error('Failed to mark notification as read');
    }
  }

  /**
   * 7.2 - Mark all notifications as read for a user
   */
  async markAllAsRead(userId: string): Promise<void> {
    try {
      const q = query(
        collection(db, this.notificationsCollection),
        where('userId', '==', userId),
        where('isRead', '==', false)
      );

      const snapshot = await getDocs(q);
      const batch = writeBatch(db);
      const now = Timestamp.fromDate(new Date());

      snapshot.docs.forEach((doc) => {
        batch.update(doc.ref, {
          isRead: true,
          updatedAt: now,
        });
      });

      await batch.commit();
    } catch (error) {
      console.error('Error marking all as read:', error);
      throw new Error('Failed to mark all notifications as read');
    }
  }

  /**
   * 7.2 - Mark a notification as unread
   */
  async markAsUnread(notificationId: string): Promise<void> {
    try {
      const notifRef = doc(db, this.notificationsCollection, notificationId);
      await updateDoc(notifRef, {
        isRead: false,
        updatedAt: Timestamp.fromDate(new Date()),
      });
    } catch (error) {
      console.error('Error marking notification as unread:', error);
      throw new Error('Failed to mark notification as unread');
    }
  }

  /**
   * 7.3 - Get filtered notifications
   */
  async getFilteredNotifications(
    userId: string,
    filterType: 'all' | 'unread' | 'read' | NotificationType = 'all'
  ): Promise<Notification[]> {
    try {
      let q;

      if (filterType === 'all') {
        q = query(
          collection(db, this.notificationsCollection),
          where('userId', '==', userId),
          orderBy('createdAt', 'desc')
        );
      } else if (filterType === 'unread') {
        q = query(
          collection(db, this.notificationsCollection),
          where('userId', '==', userId),
          where('isRead', '==', false),
          orderBy('createdAt', 'desc')
        );
      } else if (filterType === 'read') {
        q = query(
          collection(db, this.notificationsCollection),
          where('userId', '==', userId),
          where('isRead', '==', true),
          orderBy('createdAt', 'desc')
        );
      } else {
        // Filter by notification type
        q = query(
          collection(db, this.notificationsCollection),
          where('userId', '==', userId),
          where('type', '==', filterType),
          orderBy('createdAt', 'desc')
        );
      }

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) =>
        this.convertDocToNotification(doc as QueryDocumentSnapshot<DocumentData>)
      );
    } catch (error) {
      console.error('Error fetching filtered notifications:', error);
      throw new Error('Failed to fetch filtered notifications');
    }
  }

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, this.notificationsCollection, notificationId));
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw new Error('Failed to delete notification');
    }
  }

  /**
   * Delete all notifications for a user
   */
  async deleteAllNotifications(userId: string): Promise<void> {
    try {
      const q = query(
        collection(db, this.notificationsCollection),
        where('userId', '==', userId)
      );

      const snapshot = await getDocs(q);
      const batch = writeBatch(db);

      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });

      await batch.commit();
    } catch (error) {
      console.error('Error deleting all notifications:', error);
      throw new Error('Failed to delete all notifications');
    }
  }
}

export default new NotificationService();