/**
 * KumbhSevak — Firebase Seed Script
 *
 * Run with: npx ts-node scripts/seed.ts
 * Or: npx tsx scripts/seed.ts
 *
 * Requires FIREBASE_* environment variables to be set.
 * Creates demo users, training modules, groups, and zones.
 *
 * ⚠️ WARNING: This creates real Firebase Auth users.
 * Only run against a development/demo Firebase project.
 */

// Load .env file before anything else
import { config } from 'dotenv';
import { resolve } from 'path';
config({ path: resolve(__dirname, '../.env') });

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  addDoc,
  collection,
  serverTimestamp,
} from 'firebase/firestore';

// Load from environment
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID!,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const DEMO_USERS = [
  { email: 'zonal.head@kumbhsevak.demo', password: 'Demo@2027', name: 'Shri Rajendra Patil', role: 'zonal', volunteerId: 'KS-ZH-001' },
  { email: 'leader1@kumbhsevak.demo', password: 'Demo@2027', name: 'Smt. Priya Kulkarni', role: 'leader', volunteerId: 'KS-GL-001', zone: 'ramkund', group: 'group_ramkund_1' },
  { email: 'leader2@kumbhsevak.demo', password: 'Demo@2027', name: 'Shri Anil Deshmukh', role: 'leader', volunteerId: 'KS-GL-002', zone: 'panchavati', group: 'group_panchavati_1' },
  { email: 'leader3@kumbhsevak.demo', password: 'Demo@2027', name: 'Smt. Meera Joshi', role: 'leader', volunteerId: 'KS-GL-003', zone: 'tapovan', group: 'group_tapovan_1' },
  { email: 'volunteer1@kumbhsevak.demo', password: 'Demo@2027', name: 'Rahul Sharma', role: 'volunteer', volunteerId: 'KS-2027-00001', zone: 'ramkund', group: 'group_ramkund_1' },
  { email: 'volunteer2@kumbhsevak.demo', password: 'Demo@2027', name: 'Sunita Pawar', role: 'volunteer', volunteerId: 'KS-2027-00002', zone: 'ramkund', group: 'group_ramkund_1' },
];

const TRAINING_MODULES = [
  { id: 'training_orientation', title: 'Kumbh Mela Volunteer Orientation', isMandatory: true, durationMinutes: 30, passingScore: 70, order: 1 },
  { id: 'training_safety', title: 'Crowd Safety and Emergency Response', isMandatory: true, durationMinutes: 45, passingScore: 75, order: 2 },
  { id: 'training_firstaid', title: 'Basic First Aid for Mass Events', isMandatory: false, durationMinutes: 60, passingScore: 80, order: 3 },
  { id: 'training_communication', title: 'Communication Protocols', isMandatory: false, durationMinutes: 20, passingScore: 70, order: 4 },
  { id: 'training_lostfound', title: 'Lost & Found Protocols', isMandatory: false, durationMinutes: 25, passingScore: 70, order: 5 },
];

const ZONES = [
  { id: 'trimbakeshwar', name: 'Trimbakeshwar', lat: 19.9342, lng: 73.5300, capacity: 150 },
  { id: 'ramkund', name: 'Ramkund', lat: 19.9975, lng: 73.7898, capacity: 200 },
  { id: 'tapovan', name: 'Tapovan', lat: 20.0053, lng: 73.7765, capacity: 100 },
  { id: 'panchavati', name: 'Panchavati', lat: 19.9986, lng: 73.7916, capacity: 120 },
  { id: 'medical', name: 'Medical Camps', lat: 20.0010, lng: 73.7850, capacity: 80 },
];

async function createUser(userData: typeof DEMO_USERS[0]) {
  console.log(`Creating user: ${userData.email}`);
  try {
    const credential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
    await updateProfile(credential.user, { displayName: userData.name });

    await setDoc(doc(db, 'users', credential.user.uid), {
      uid: credential.user.uid,
      email: userData.email,
      fullName: userData.name,
      phone: '9876543210',
      role: userData.role,
      volunteerId: userData.volunteerId,
      verificationStatus: 'approved',
      assignedZone: userData.zone ?? null,
      assignedGroup: userData.group ?? null,
      language: 'en',
      isActive: true,
      isDemo: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log(`✓ Created: ${userData.name}`);
    return credential.user.uid;
  } catch (e: any) {
    if (e.code === 'auth/email-already-in-use') {
      console.log(`⚠ Already exists: ${userData.email}`);
    } else {
      console.error(`✗ Failed: ${userData.email}`, e.message);
    }
    return null;
  }
}

async function seedTraining() {
  for (const module of TRAINING_MODULES) {
    await setDoc(doc(db, 'trainingModules', module.id), {
      ...module,
      createdAt: serverTimestamp(),
    });
    console.log(`✓ Training module: ${module.title}`);
  }
}

async function seedZones() {
  for (const zone of ZONES) {
    await setDoc(doc(db, 'zones', zone.id), {
      ...zone,
      nameHi: zone.name,
      nameMr: zone.name,
      color: '#8B321F',
      createdAt: serverTimestamp(),
    });
    console.log(`✓ Zone: ${zone.name}`);
  }
}

async function main() {
  console.log('\n🚀 KumbhSevak Seed Script\n');
  console.log('⚠️  This creates demo data in Firebase. Ensure you are using a DEVELOPMENT project.\n');

  console.log('1. Creating demo users...');
  for (const user of DEMO_USERS) {
    await createUser(user);
  }

  console.log('\n2. Seeding training modules...');
  await seedTraining();

  console.log('\n3. Seeding zones...');
  await seedZones();

  console.log('\n✅ Seed complete!\n');
  console.log('Demo credentials:');
  DEMO_USERS.forEach(u => console.log(`  ${u.role.padEnd(10)} ${u.email} / ${u.password}`));
  process.exit(0);
}

main().catch(e => { console.error('Seed failed:', e); process.exit(1); });
