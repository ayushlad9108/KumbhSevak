/**
 * KumbhSevak — Firebase Configuration
 *
 * Store your actual Firebase credentials in environment variables.
 * For Expo, prefix with EXPO_PUBLIC_ so they are available at build time.
 *
 * Required .env file (never commit to version control):
 *   EXPO_PUBLIC_FIREBASE_API_KEY=
 *   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
 *   EXPO_PUBLIC_FIREBASE_PROJECT_ID=
 *   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
 *   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
 *   EXPO_PUBLIC_FIREBASE_APP_ID=
 *   EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? 'REPLACE_WITH_YOUR_API_KEY',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? 'REPLACE_WITH_YOUR_AUTH_DOMAIN',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? 'REPLACE_WITH_YOUR_PROJECT_ID',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? 'REPLACE_WITH_YOUR_STORAGE_BUCKET',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? 'REPLACE_WITH_SENDER_ID',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? 'REPLACE_WITH_YOUR_APP_ID',
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const isNew = getApps().length === 0;
const app = isNew ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);

// experimentalForceLongPolling fixes the WebSocket crash in Expo Go on Android
export const db = isNew
  ? initializeFirestore(app, { experimentalForceLongPolling: true })
  : getFirestore(app);

export const storage = getStorage(app);

export default app;
