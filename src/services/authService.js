import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase/config.js';

export async function registerWithEmail({ name, email, password }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });
  await upsertUserProfile(credential.user, { displayName: name });
  return credential.user;
}

export async function loginWithEmail({ email, password }) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  await upsertUserProfile(credential.user);
  return credential.user;
}

export async function loginWithGoogle() {
  const credential = await signInWithPopup(auth, googleProvider);
  await upsertUserProfile(credential.user);
  return credential.user;
}

export function resetPassword(email) {
  return sendPasswordResetEmail(auth, email);
}

export function logout() {
  return signOut(auth);
}

export async function updateUserProfile({ displayName, photoURL }) {
  if (!auth.currentUser) return;
  await updateProfile(auth.currentUser, { displayName, photoURL });
  await updateDoc(doc(db, 'users', auth.currentUser.uid), {
    displayName,
    avatar: photoURL || '',
    updatedAt: serverTimestamp(),
  });
}

export function changeUserPassword(password) {
  return updatePassword(auth.currentUser, password);
}

async function upsertUserProfile(user, overrides = {}) {
  await setDoc(
    doc(db, 'users', user.uid),
    {
      uid: user.uid,
      displayName: overrides.displayName || user.displayName || user.email?.split('@')[0] || 'Member',
      email: user.email,
      avatar: user.photoURL || '',
      notificationSettings: {
        assignment: true,
        comments: true,
        dueSoon: true,
        mentions: true,
        invitations: true,
      },
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true },
  );
}
