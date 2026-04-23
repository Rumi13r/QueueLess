import {
  collection, addDoc, getDocs, doc, updateDoc,
  query, where, orderBy, serverTimestamp, deleteDoc,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';
import type { Reservation, NewReservationData, ReservationStatus } from '../types/reservation';
import { SERVICE_LABELS } from '../types/reservation';

export const reservationService = {
  async createReservation(
    userId: string,
    userName: string,
    userEmail: string,
    data: NewReservationData,
  ): Promise<string> {
    const ref = await addDoc(collection(db, 'reservations'), {
      userId,
      userName,
      userEmail,
      serviceType:  data.serviceType,
      serviceLabel: SERVICE_LABELS[data.serviceType],
      date:         data.date,
      timeSlot:     data.timeSlot,
      purpose:      data.purpose,
      notes:        data.notes || '',
      status:       'pending' as ReservationStatus,
      createdAt:    serverTimestamp(),
      updatedAt:    serverTimestamp(),
    });
    return ref.id;
  },

  async getUserReservations(userId: string): Promise<Reservation[]> {
    const snap = await getDocs(
      query(
        collection(db, 'reservations'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
      ),
    );
    return snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.() || new Date(),
      updatedAt: d.data().updatedAt?.toDate?.() || new Date(),
    }) as Reservation);
  },

  async getAllReservations(): Promise<Reservation[]> {
    const snap = await getDocs(
      query(collection(db, 'reservations'), orderBy('createdAt', 'desc')),
    );
    return snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.() || new Date(),
      updatedAt: d.data().updatedAt?.toDate?.() || new Date(),
    }) as Reservation);
  },

  async updateStatus(
    id: string,
    status: ReservationStatus,
    handledBy?: string,
    employeeNotes?: string,
  ): Promise<void> {
    await updateDoc(doc(db, 'reservations', id), {
      status,
      updatedAt:     serverTimestamp(),
      ...(handledBy    ? { handledBy }    : {}),
      ...(employeeNotes ? { employeeNotes } : {}),
    });
  },

  async deleteReservation(id: string): Promise<void> {
    await deleteDoc(doc(db, 'reservations', id));
  },
};