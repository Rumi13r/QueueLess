import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase"; // както ти е setup-а

export const authService = {
  async register(email: string, password: string, displayName: string) {
    // 1. Създаваме user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // 2. Добавяме displayName към auth профила
    await updateProfile(user, { displayName });

    // 3. Записваме в Firestore (СЛЕД като вече има auth)
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      email: user.email,
      displayName: displayName,
      createdAt: new Date()
    });

    return user;
  }
};