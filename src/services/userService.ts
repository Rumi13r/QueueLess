import {
  doc, getDoc, updateDoc, deleteDoc, getDocs,
  collection, query, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { db, auth } from '../firebase/firebase';
import type { UserProfile, UserRole } from '../types/user';

export const userService = {
  async getUser(uid: string): Promise<UserProfile | null> {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid,
      ...d,
      createdAt: d.createdAt?.toDate?.() || new Date(),
      updatedAt: d.updatedAt?.toDate?.() || new Date(),
    } as UserProfile;
  },

  async getAllUsers(): Promise<UserProfile[]> {
    const snap = await getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc')));
    return snap.docs.map(d => {
      const data = d.data();
      return {
        uid: d.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
      } as UserProfile;
    });
  },

  async updateUser(uid: string, data: Partial<Omit<UserProfile, 'uid' | 'createdAt'>>): Promise<void> {
    await updateDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() });
    if (data.displayName && auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: data.displayName });
    }
  },

  async updateRole(uid: string, role: UserRole): Promise<void> {
    await updateDoc(doc(db, 'users', uid), { role, updatedAt: serverTimestamp() });
  },

  async deleteUser(uid: string): Promise<void> {
    await deleteDoc(doc(db, 'users', uid));
  },
};