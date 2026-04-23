import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  deleteUser,
  updateProfile,
} from 'firebase/auth';
import {
  doc, setDoc, getDocs, collection, query, where, serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../firebase/firebase';

const MAX_ATTEMPTS    = 5;
const LOCK_DURATION   = 15 * 60 * 1000; // 15 min

const getAttempts = (email: string) => {
  const raw = localStorage.getItem(`attempts_${email}`);
  return raw ? JSON.parse(raw) as { count: number; lockedUntil: number | null } : { count: 0, lockedUntil: null };
};
const saveAttempts = (email: string, count: number, lockedUntil: number | null) =>
  localStorage.setItem(`attempts_${email}`, JSON.stringify({ count, lockedUntil }));
const clearAttempts = (email: string) => localStorage.removeItem(`attempts_${email}`);

export const authService = {
  async register(email: string, password: string, displayName: string): Promise<void> {
    // Check duplicate email in Firestore
    const q = query(collection(db, 'users'), where('email', '==', email));
    const snap = await getDocs(q);
    if (!snap.empty) throw new Error('Потребител с този имейл вече съществува.');

    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName });
    await setDoc(doc(db, 'users', cred.user.uid), {
      email,
      displayName,
      role: 'user',
      phone: '',
      grade: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  async login(email: string, password: string): Promise<void> {
    const attempts = getAttempts(email);
    if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
      const remaining = Math.ceil((attempts.lockedUntil - Date.now()) / 60000);
      throw new Error(`Акаунтът е заключен. Опитайте след ${remaining} мин.`);
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
      clearAttempts(email);
    } catch {
      const newCount = (attempts.count || 0) + 1;
      if (newCount >= MAX_ATTEMPTS) {
        saveAttempts(email, newCount, Date.now() + LOCK_DURATION);
        throw new Error('Твърде много грешни опити. Акаунтът е заключен за 15 минути.');
      }
      saveAttempts(email, newCount, null);
      throw new Error(`Грешен имейл или парола. (${newCount}/${MAX_ATTEMPTS} опита)`);
    }
  },

  async logout(): Promise<void> {
    await signOut(auth);
  },

  async resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email);
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const user = auth.currentUser;
    if (!user?.email) throw new Error('Не сте влезли в системата.');
    const cred = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, cred);
    await updatePassword(user, newPassword);
  },

  async deleteAccount(password: string): Promise<void> {
    const user = auth.currentUser;
    if (!user?.email) throw new Error('Не сте влезли в системата.');
    const cred = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, cred);
    await deleteUser(user);
  },
};