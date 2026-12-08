/**
 * KumbhSevak — Firebase Authentication Service
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './config';
import { writeAuditLog } from './firestore';
import type { UserProfile, UserRole } from '../../types';

// ─── Registration ─────────────────────────────────────────────────────────────

export async function registerUser(params: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role?: UserRole;
  language?: string;
}): Promise<UserProfile> {
  const { email, password, fullName, phone, role = 'volunteer', language = 'en' } = params;

  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const { uid } = credential.user;

  await updateProfile(credential.user, { displayName: fullName });

  const profile: Omit<UserProfile, 'createdAt' | 'updatedAt'> & { createdAt: unknown; updatedAt: unknown } = {
    uid,
    email,
    phone,
    role,
    fullName,
    language: (language ?? 'en') as 'en' | 'hi' | 'mr',
    verificationStatus: 'unverified',
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'users', uid), profile);

  await writeAuditLog({
    action: 'user_registered',
    actorUid: uid,
    actorName: fullName,
    actorRole: role,
    details: { email, role },
  });

  return { ...profile, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
}

// ─── Sign In ──────────────────────────────────────────────────────────────────

export async function signIn(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

// ─── Sign Out ─────────────────────────────────────────────────────────────────

export async function signOutUser(): Promise<void> {
  const user = auth.currentUser;
  if (user) {
    await writeAuditLog({
      action: 'user_signout',
      actorUid: user.uid,
      actorName: user.displayName ?? 'Unknown',
      actorRole: 'volunteer',
      details: {},
    });
  }
  await signOut(auth);
}

// ─── Password Reset ───────────────────────────────────────────────────────────

export async function requestPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

// ─── Profile Fetching ─────────────────────────────────────────────────────────

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void> {
  await updateDoc(doc(db, 'users', uid), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

// ─── Auth State Observer ──────────────────────────────────────────────────────

export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
