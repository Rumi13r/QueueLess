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

} from 'firebase/firestore';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import type { Timeslot, TimeslotCreateInput } from '../types/timeslot'

class TimeslotService {
  private timeslotsCollection = 'timeslots';

  async createTimeslot(input: TimeslotCreateInput): Promise<string> {
    try {
      // Validate timeslot doesn't overlap
      await this.validateNoOverlap(
        input.serviceId,
        input.startTime,
        input.endTime
      );

      // Validate dates are valid
      if (input.startTime >= input.endTime) {
        throw new Error('Start time must be before end time');
      }

      if (input.maxCapacity < 1) {
        throw new Error('Max capacity must be at least 1');
      }

      const now = new Date();
      const timeslot = {
        serviceId: input.serviceId,
        startTime: Timestamp.fromDate(new Date(input.startTime)),
        endTime: Timestamp.fromDate(new Date(input.endTime)),
        maxCapacity: input.maxCapacity,
        currentBookings: 0,
        isActive: true,
        createdAt: Timestamp.fromDate(now),
        updatedAt: Timestamp.fromDate(now),
        bookedUserIds: [],
      };

      const docRef = await addDoc(
        collection(db, this.timeslotsCollection),
        timeslot
      );
      return docRef.id;
    } catch (error) {
      console.error('Error creating timeslot:', error);
      throw error;
    }
  }

  /**
   * 8.1 - Validate no overlapping timeslots for same service
   */
  private async validateNoOverlap(
    serviceId: string,
    startTime: Date,
    endTime: Date
  ): Promise<void> {
    const q = query(
      collection(db, this.timeslotsCollection),
      where('serviceId', '==', serviceId),
      where('isActive', '==', true)
    );

    const snapshot = await getDocs(q);

    for (const docSnapshot of snapshot.docs) {
      const existingSlot = docSnapshot.data();
      const existingStart = existingSlot.startTime?.toDate() || new Date();
      const existingEnd = existingSlot.endTime?.toDate() || new Date();

      // Check for overlap
      if (startTime < existingEnd && endTime > existingStart) {
        throw new Error('Timeslot overlaps with existing timeslot');
      }
    }
  }

  /**
   * 8.2 - Get all available timeslots for a service
   */
  async getAvailableTimeslots(serviceId: string): Promise<Timeslot[]> {
    try {
      const q = query(
        collection(db, this.timeslotsCollection),
        where('serviceId', '==', serviceId),
        where('isActive', '==', true),
        orderBy('startTime', 'asc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => this.convertDocToTimeslot(doc));
    } catch (error) {
      console.error('Error fetching available timeslots:', error);
      throw new Error('Failed to fetch available timeslots');
    }
  }

  /**
   * 8.5 - Get all timeslots for a service (including inactive)
   */
  async getTimeslots(serviceId: string): Promise<Timeslot[]> {
    try {
      const q = query(
        collection(db, this.timeslotsCollection),
        where('serviceId', '==', serviceId),
        orderBy('startTime', 'asc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => this.convertDocToTimeslot(doc));
    } catch (error) {
      console.error('Error fetching timeslots:', error);
      throw new Error('Failed to fetch timeslots');
    }
  }

  /**
   * 8.2 & 8.5 - Check if a timeslot is available for booking
   */
  async isTimeslotAvailable(timeslotId: string): Promise<boolean> {
    try {
      const timeslot = await this.getTimeslotById(timeslotId);
      if (!timeslot) {
        return false;
      }
      return (
        timeslot.isActive &&
        timeslot.currentBookings < timeslot.maxCapacity
      );
    } catch (error) {
      console.error('Error checking timeslot availability:', error);
      return false;
    }
  }

  /**
   * 8.3 - Book a timeslot for a user
   */
  async bookTimeslot(timeslotId: string, userId: string): Promise<void> {
    try {
      const timeslot = await this.getTimeslotById(timeslotId);

      if (!timeslot) {
        throw new Error('Timeslot not found');
      }

      if (!timeslot.isActive) {
        throw new Error('Timeslot is not active');
      }

      if (timeslot.currentBookings >= timeslot.maxCapacity) {
        throw new Error('Timeslot is at full capacity');
      }

      if (timeslot.bookedUserIds.includes(userId)) {
        throw new Error('User already has a booking for this timeslot');
      }

      const timeslotRef = doc(db, this.timeslotsCollection, timeslotId);
      await updateDoc(timeslotRef, {
        currentBookings: timeslot.currentBookings + 1,
        bookedUserIds: [...timeslot.bookedUserIds, userId],
        updatedAt: Timestamp.fromDate(new Date()),
      });
    } catch (error) {
      console.error('Error booking timeslot:', error);
      throw error;
    }
  }

  /**
   * 8.3 - Cancel a booking and free up a timeslot
   */
  async cancelBooking(timeslotId: string, userId: string): Promise<void> {
    try {
      const timeslot = await this.getTimeslotById(timeslotId);

      if (!timeslot) {
        throw new Error('Timeslot not found');
      }

      if (!timeslot.bookedUserIds.includes(userId)) {
        throw new Error('User does not have a booking for this timeslot');
      }

      const timeslotRef = doc(db, this.timeslotsCollection, timeslotId);
      const updatedUserIds = timeslot.bookedUserIds.filter((id) => id !== userId);

      await updateDoc(timeslotRef, {
        currentBookings: Math.max(0, timeslot.currentBookings - 1),
        bookedUserIds: updatedUserIds,
        updatedAt: Timestamp.fromDate(new Date()),
      });
    } catch (error) {
      console.error('Error cancelling booking:', error);
      throw error;
    }
  }

  /**
   * 8.4 - Deactivate a timeslot
   */
  async deactivateTimeslot(timeslotId: string): Promise<void> {
    try {
      const timeslotRef = doc(db, this.timeslotsCollection, timeslotId);
      await updateDoc(timeslotRef, {
        isActive: false,
        updatedAt: Timestamp.fromDate(new Date()),
      });
    } catch (error) {
      console.error('Error deactivating timeslot:', error);
      throw new Error('Failed to deactivate timeslot');
    }
  }

  /**
   * 8.4 - Activate a timeslot
   */
  async activateTimeslot(timeslotId: string): Promise<void> {
    try {
      const timeslotRef = doc(db, this.timeslotsCollection, timeslotId);
      await updateDoc(timeslotRef, {
        isActive: true,
        updatedAt: Timestamp.fromDate(new Date()),
      });
    } catch (error) {
      console.error('Error activating timeslot:', error);
      throw new Error('Failed to activate timeslot');
    }
  }

  /**
   * Get a timeslot by ID
   */
  async getTimeslotById(timeslotId: string): Promise<Timeslot | null> {
    try {
      const docSnap = await getDocs(
        query(collection(db, this.timeslotsCollection))
      );

      for (const docSnapshot of docSnap.docs) {
        if (docSnapshot.id === timeslotId) {
          return this.convertDocToTimeslot(docSnapshot);
        }
      }

      return null;
    } catch (error) {
      console.error('Error fetching timeslot:', error);
      return null;
    }
  }

  /**
   * Helper method to convert Firestore document to Timeslot object
   */
  private convertDocToTimeslot(doc: QueryDocumentSnapshot<DocumentData>): Timeslot {
    const data = doc.data();
    return {
      id: doc.id,
      serviceId: data.serviceId,
      startTime: data.startTime?.toDate() || new Date(),
      endTime: data.endTime?.toDate() || new Date(),
      maxCapacity: data.maxCapacity,
      currentBookings: data.currentBookings || 0,
      isActive: data.isActive ?? true,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
      bookedUserIds: data.bookedUserIds || [],
    };
  }

  /**
   * Delete a timeslot
   */
  async deleteTimeslot(timeslotId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, this.timeslotsCollection, timeslotId));
    } catch (error) {
      console.error('Error deleting timeslot:', error);
      throw new Error('Failed to delete timeslot');
    }
  }
}

export default new TimeslotService();
