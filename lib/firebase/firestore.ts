/**
 * KumbhSevak — Firestore Data Access Layer
 */

import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  type QueryConstraint,
  type DocumentData,
  type Unsubscribe,
} from 'firebase/firestore';import { db, auth } from './config';
import type {
  UserProfile,
  VolunteerApplication,
  Incident,
  Assignment,
  Shift,
  Availability,
  AttendanceRecord,
  VolunteerLocation,
  Notification,
  TrainingModule,
  TrainingProgress,
  RewardRecord,
  Certificate,
  LostFoundCase,
  AuditLog,
  UserRole,
} from '../../types';

// ─── Utility ──────────────────────────────────────────────────────────────────

export function toDate(val: Timestamp | Date | string | undefined): Date | undefined {
  if (!val) return undefined;
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  return new Date(val);
}

// ─── Audit Logs ──────────────────────────────────────────────────────────────

export async function writeAuditLog(params: {
  action: string;
  actorUid: string;
  actorName: string;
  actorRole: UserRole;
  targetUid?: string;
  targetName?: string;
  details: Record<string, unknown>;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'auditLogs'), {
      ...params,
      timestamp: serverTimestamp(),
    });
  } catch {
    // Non-blocking — log failure should not break main flow
    console.warn('Audit log write failed:', params.action);
  }
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function getAllUsers(): Promise<UserProfile[]> {
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.map(d => d.data() as UserProfile);
}

export async function getUsersByRole(role: UserRole): Promise<UserProfile[]> {
  const q = query(collection(db, 'users'), where('role', '==', role));
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data() as UserProfile);
}

export async function getUsersByGroup(groupId: string): Promise<UserProfile[]> {
  const q = query(collection(db, 'users'), where('assignedGroup', '==', groupId));
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data() as UserProfile);
}

export function subscribeToUser(uid: string, cb: (u: UserProfile | null) => void): Unsubscribe {
  return onSnapshot(doc(db, 'users', uid), snap => {
    cb(snap.exists() ? (snap.data() as UserProfile) : null);
  });
}

// ─── Volunteer Applications ───────────────────────────────────────────────────

export async function submitApplication(app: Omit<VolunteerApplication, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'volunteerApplications'), {
    ...app,
    submittedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getApplicationByUid(uid: string): Promise<VolunteerApplication | null> {
  const q = query(collection(db, 'volunteerApplications'), where('uid', '==', uid), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as VolunteerApplication;
}

export async function getAllApplications(): Promise<VolunteerApplication[]> {
  const snap = await getDocs(collection(db, 'volunteerApplications'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as VolunteerApplication));
}

export async function updateApplicationVerification(
  applicationId: string,
  status: 'approved' | 'rejected',
  notes: string,
  reviewerUid: string,
  reviewerName: string
): Promise<void> {
  await updateDoc(doc(db, 'volunteerApplications', applicationId), {
    verificationStatus: status,
    verificationNotes: notes,
    reviewedBy: reviewerUid,
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Fetch the application to get the uid
  const appSnap = await getDoc(doc(db, 'volunteerApplications', applicationId));
  if (appSnap.exists()) {
    const appData = appSnap.data() as VolunteerApplication;
    // Update the user's verification status
    await updateDoc(doc(db, 'users', appData.uid), {
      verificationStatus: status,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      action: 'verification_decision',
      actorUid: reviewerUid,
      actorName: reviewerName,
      actorRole: 'zonal',
      targetUid: appData.uid,
      targetName: appData.fullName,
      details: { status, notes, applicationId },
    });
  }
}

// ─── Assignments ──────────────────────────────────────────────────────────────

export async function createAssignment(assignment: Omit<Assignment, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'assignments'), {
    ...assignment,
    assignedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getAssignmentsByVolunteer(uid: string): Promise<Assignment[]> {
  const q = query(
    collection(db, 'assignments'),
    where('volunteerUid', '==', uid),
    orderBy('date', 'desc'),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Assignment));
}

export async function getAssignmentsByZone(zoneId: string): Promise<Assignment[]> {
  const q = query(collection(db, 'assignments'), where('zoneId', '==', zoneId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Assignment));
}

export async function updateAssignmentStatus(
  assignmentId: string,
  status: Assignment['status']
): Promise<void> {
  await updateDoc(doc(db, 'assignments', assignmentId), { status });
}

// ─── Shifts ───────────────────────────────────────────────────────────────────

export async function getShiftsByZone(zoneId: string): Promise<Shift[]> {
  const q = query(collection(db, 'shifts'), where('zoneId', '==', zoneId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Shift));
}

export async function getAllShifts(): Promise<Shift[]> {
  const snap = await getDocs(collection(db, 'shifts'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Shift));
}

// ─── Availability ─────────────────────────────────────────────────────────────

export async function submitAvailability(avail: Omit<Availability, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'availability'), {
    ...avail,
    submittedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getAvailabilityByVolunteer(uid: string): Promise<Availability[]> {
  const q = query(collection(db, 'availability'), where('volunteerUid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Availability));
}

// ─── Volunteer Locations ──────────────────────────────────────────────────────

export async function updateVolunteerLocation(loc: VolunteerLocation): Promise<void> {
  await setDoc(doc(db, 'volunteerLocations', loc.uid), {
    ...loc,
    updatedAt: serverTimestamp(),
  });
}

export async function getAllVolunteerLocations(): Promise<VolunteerLocation[]> {
  const snap = await getDocs(collection(db, 'volunteerLocations'));
  return snap.docs.map(d => d.data() as VolunteerLocation);
}

export function subscribeToVolunteerLocations(
  cb: (locs: VolunteerLocation[]) => void
): Unsubscribe {
  return onSnapshot(collection(db, 'volunteerLocations'), snap => {
    cb(snap.docs.map(d => d.data() as VolunteerLocation));
  });
}

// ─── Attendance ───────────────────────────────────────────────────────────────

export async function recordAttendance(record: Omit<AttendanceRecord, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'attendance'), {
    ...record,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getAttendanceByVolunteer(uid: string): Promise<AttendanceRecord[]> {
  const q = query(
    collection(db, 'attendance'),
    where('volunteerUid', '==', uid),
    orderBy('date', 'desc'),
    limit(100)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as AttendanceRecord));
}

export async function checkDuplicateAttendance(
  volunteerUid: string,
  assignmentId: string
): Promise<boolean> {
  const q = query(
    collection(db, 'attendance'),
    where('volunteerUid', '==', volunteerUid),
    where('assignmentId', '==', assignmentId),
    limit(1)
  );
  const snap = await getDocs(q);
  return !snap.empty;
}

// ─── Incidents ────────────────────────────────────────────────────────────────

export async function createIncident(incident: Omit<Incident, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'incidents'), {
    ...incident,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getAllIncidents(): Promise<Incident[]> {
  const q = query(collection(db, 'incidents'), orderBy('createdAt', 'desc'), limit(200));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Incident));
}

export async function getIncidentsByZone(zoneId: string): Promise<Incident[]> {
  const q = query(
    collection(db, 'incidents'),
    where('zoneId', '==', zoneId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Incident));
}

export async function getIncidentsByLeader(leaderUid: string): Promise<Incident[]> {
  const q = query(
    collection(db, 'incidents'),
    where('assignedLeader', '==', leaderUid),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Incident));
}

export async function updateIncident(
  incidentId: string,
  updates: Partial<Incident>
): Promise<void> {
  await updateDoc(doc(db, 'incidents', incidentId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export function subscribeToIncidents(cb: (incidents: Incident[]) => void): Unsubscribe {
  const q = query(collection(db, 'incidents'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(q, snap => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Incident)));
  });
}

// ─── Lost & Found ─────────────────────────────────────────────────────────────

export async function createLostFoundCase(lf: Omit<LostFoundCase, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'lostAndFound'), {
    ...lf,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getAllLostFoundCases(): Promise<LostFoundCase[]> {
  const q = query(collection(db, 'lostAndFound'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as LostFoundCase));
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function createNotification(notif: Omit<Notification, 'id'>): Promise<void> {
  await addDoc(collection(db, 'notifications'), {
    ...notif,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToNotifications(
  uid: string,
  cb: (notifs: Notification[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'notifications'),
    where('recipientUid', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(q, snap => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Notification)));
  });
}

export async function markNotificationRead(notifId: string): Promise<void> {
  await updateDoc(doc(db, 'notifications', notifId), { read: true });
}

// ─── Training ─────────────────────────────────────────────────────────────────

export async function getAllTrainingModules(): Promise<TrainingModule[]> {
  const q = query(collection(db, 'trainingModules'), orderBy('order'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as TrainingModule));
}

export async function getTrainingProgress(uid: string): Promise<TrainingProgress[]> {
  const q = query(collection(db, 'trainingProgress'), where('volunteerUid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as TrainingProgress));
}

export async function updateTrainingProgress(progress: Omit<TrainingProgress, 'id'>): Promise<void> {
  const q = query(
    collection(db, 'trainingProgress'),
    where('volunteerUid', '==', progress.volunteerUid),
    where('moduleId', '==', progress.moduleId),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) {
    await addDoc(collection(db, 'trainingProgress'), {
      ...progress,
      updatedAt: serverTimestamp(),
    });
  } else {
    await updateDoc(snap.docs[0].ref, { ...progress, updatedAt: serverTimestamp() });
  }
}

// ─── Rewards ──────────────────────────────────────────────────────────────────

export async function awardPoints(record: Omit<RewardRecord, 'id'>): Promise<void> {
  await addDoc(collection(db, 'rewards'), {
    ...record,
    createdAt: serverTimestamp(),
  });
}

export async function getRewardsByVolunteer(uid: string): Promise<RewardRecord[]> {
  const q = query(collection(db, 'rewards'), where('volunteerUid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as RewardRecord));
}

export async function getLeaderboard(limitCount = 20): Promise<{ uid: string; name: string; points: number; volunteerId?: string }[]> {
  // Aggregate points per volunteer from the rewards collection
  const snap = await getDocs(collection(db, 'rewards'));
  const totals: Record<string, { points: number; uid: string }> = {};
  snap.docs.forEach(d => {
    const r = d.data() as RewardRecord;
    if (!totals[r.volunteerUid]) totals[r.volunteerUid] = { points: 0, uid: r.volunteerUid };
    totals[r.volunteerUid].points += r.points;
  });

  const userSnap = await getDocs(collection(db, 'users'));
  const users: Record<string, { name: string; volunteerId?: string }> = {};
  userSnap.docs.forEach(d => {
    const u = d.data() as UserProfile;
    users[u.uid] = { name: u.fullName, volunteerId: u.volunteerId };
  });

  return Object.values(totals)
    .map(t => ({ uid: t.uid, name: users[t.uid]?.name ?? 'Unknown', points: t.points, volunteerId: users[t.uid]?.volunteerId }))
    .sort((a, b) => b.points - a.points)
    .slice(0, limitCount);
}

// ─── Certificates ─────────────────────────────────────────────────────────────

export async function issueCertificate(cert: Omit<Certificate, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'certificates'), {
    ...cert,
    issuedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getCertificateByVolunteer(uid: string): Promise<Certificate | null> {
  const q = query(collection(db, 'certificates'), where('volunteerUid', '==', uid), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as Certificate;
}

export async function getCertificateById(certId: string): Promise<Certificate | null> {
  const q = query(collection(db, 'certificates'), where('certificateId', '==', certId), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as Certificate;
}

// ─── Groups ───────────────────────────────────────────────────────────────────

export async function getAllGroups() {
  const snap = await getDocs(collection(db, 'groups'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getGroupsByLeader(leaderUid: string) {
  const q = query(collection(db, 'groups'), where('leaderUid', '==', leaderUid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getGroupsByZone(zoneId: string) {
  const q = query(collection(db, 'groups'), where('zoneId', '==', zoneId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ─── Audit Logs ──────────────────────────────────────────────────────────────

export async function getRecentAuditLogs(limitCount = 100): Promise<AuditLog[]> {
  const q = query(collection(db, 'auditLogs'), orderBy('timestamp', 'desc'), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as AuditLog));
}
