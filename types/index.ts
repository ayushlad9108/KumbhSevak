/**
 * KumbhSevak — Core TypeScript Types
 */

import type { INCIDENT_STATUSES, VERIFICATION_STATUSES, USER_ROLES } from '../constants/Config';

export type UserRole = typeof USER_ROLES[number];
export type VerificationStatus = typeof VERIFICATION_STATUSES[number];
export type IncidentStatus = typeof INCIDENT_STATUSES[number];
export type ShiftId = 'morning' | 'afternoon' | 'night';

// ─── User / Profile ──────────────────────────────────────────────────────────

export interface UserProfile {
  uid: string;
  email: string;
  phone: string;
  role: UserRole;
  fullName: string;
  fullNameDevanagari?: string;
  photoURL?: string;
  selfieURL?: string;
  verificationStatus: VerificationStatus;
  volunteerId?: string; // e.g. KS-2027-00123
  assignedZone?: string;
  assignedGroup?: string;
  groupLeaderUid?: string;
  language: 'en' | 'hi' | 'mr';
  isActive: boolean;
  isDemo?: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ─── Volunteer Application ────────────────────────────────────────────────────

export interface VolunteerApplication {
  id: string;
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  address: string;
  age: number;
  language: string;
  skills: string[];
  qualifications: string;
  preferredZones: string[];
  preferredShifts: ShiftId[];
  idDocumentURL?: string;
  idDocumentType: string;
  selfieURL?: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  reviewedBy?: string;
  reviewedAt?: Date | string;
  submittedAt: Date | string;
  updatedAt: Date | string;
}

// ─── Zone ────────────────────────────────────────────────────────────────────

export interface Zone {
  id: string;
  name: string;
  nameHi: string;
  nameMr: string;
  lat: number;
  lng: number;
  color: string;
  capacity: number;
  currentCount?: number;
  description?: string;
}

// ─── Group ───────────────────────────────────────────────────────────────────

export interface Group {
  id: string;
  name: string;
  zoneId: string;
  leaderUid: string;
  leaderName: string;
  memberUids: string[];
  capacity: number;
  description?: string;
  createdAt: Date | string;
}

// ─── Shift ───────────────────────────────────────────────────────────────────

export interface Shift {
  id: string;
  shiftType: ShiftId;
  date: string; // YYYY-MM-DD
  zoneId: string;
  roleRequired: string;
  requiredCount: number;
  assignedVolunteers: string[];
  status: 'open' | 'filled' | 'partial';
  createdBy: string;
  createdAt: Date | string;
}

// ─── Assignment ───────────────────────────────────────────────────────────────

export interface Assignment {
  id: string;
  volunteerUid: string;
  volunteerName: string;
  shiftId: string;
  shiftType: ShiftId;
  date: string;
  zoneId: string;
  role: string;
  status: 'assigned' | 'confirmed' | 'on_duty' | 'completed' | 'absent' | 'swap_requested';
  assignedBy: string;
  assignedAt: Date | string;
  checkInTime?: Date | string;
  checkOutTime?: Date | string;
  notes?: string;
}

// ─── Availability ─────────────────────────────────────────────────────────────

export interface Availability {
  id: string;
  volunteerUid: string;
  date: string;
  shifts: ShiftId[];
  submittedAt: Date | string;
}

// ─── Volunteer Location ───────────────────────────────────────────────────────

export interface VolunteerLocation {
  uid: string;
  volunteerName: string;
  lat: number;
  lng: number;
  accuracy?: number;
  zoneId?: string;
  assignmentId?: string;
  status: 'active' | 'idle' | 'offline';
  isDemo?: boolean;
  updatedAt: Date | string;
}

// ─── Attendance ───────────────────────────────────────────────────────────────

export interface AttendanceRecord {
  id: string;
  volunteerUid: string;
  assignmentId: string;
  shiftId: string;
  date: string;
  checkInTime: Date | string;
  checkOutTime?: Date | string;
  checkInLat?: number;
  checkInLng?: number;
  checkInMethod: 'qr' | 'manual' | 'location';
  verifiedBy?: string;
  durationHours?: number;
  createdAt: Date | string;
}

// ─── Incident ─────────────────────────────────────────────────────────────────

export interface Incident {
  id: string;
  incidentId: string; // Human-readable, e.g. INC-2027-00042
  category: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: IncidentStatus;
  reportedBy: string;
  reportedByName: string;
  reportedByRole: UserRole;
  zoneId?: string;
  lat?: number;
  lng?: number;
  assignedLeader?: string;
  assignedLeaderName?: string;
  escalatedTo?: string;
  escalatedToName?: string;
  responseNotes: string[];
  resolutionDetails?: string;
  acknowledgedAt?: Date | string;
  resolvedAt?: Date | string;
  closedAt?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
  isDemo?: boolean;
}

// ─── Lost & Found ─────────────────────────────────────────────────────────────

export interface LostFoundCase {
  id: string;
  caseId: string; // LF-2027-00001
  type: 'lost' | 'found';
  description: string;
  age?: number;
  gender?: string;
  lastSeenLocation?: string;
  lastSeenTime?: Date | string;
  reportedBy: string;
  reportedByName: string;
  status: 'open' | 'matched' | 'closed';
  matchedCaseId?: string;
  zoneId?: string;
  authorizedContactOnly: boolean;
  notes?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ─── Notification ─────────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  recipientUid: string;
  type: 'assignment' | 'shift_change' | 'sos' | 'incident' | 'announcement' | 'approval' | 'reminder' | 'system';
  title: string;
  titleHi?: string;
  titleMr?: string;
  body: string;
  bodyHi?: string;
  bodyMr?: string;
  relatedId?: string;
  read: boolean;
  createdAt: Date | string;
}

// ─── Training ─────────────────────────────────────────────────────────────────

export interface TrainingModule {
  id: string;
  title: string;
  titleHi?: string;
  titleMr?: string;
  description: string;
  videoURL?: string;
  resourceURL?: string;
  isMandatory: boolean;
  quizQuestions?: QuizQuestion[];
  passingScore: number;
  durationMinutes: number;
  order: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface TrainingProgress {
  id: string;
  volunteerUid: string;
  moduleId: string;
  completed: boolean;
  quizScore?: number;
  quizPassed?: boolean;
  completedAt?: Date | string;
  updatedAt: Date | string;
}

// ─── Rewards ──────────────────────────────────────────────────────────────────

export interface RewardRecord {
  id: string;
  volunteerUid: string;
  points: number;
  reason: string;
  category: 'attendance' | 'task' | 'training' | 'sos_response' | 'referral' | 'bonus';
  relatedId?: string;
  createdAt: Date | string;
}

export interface Badge {
  id: string;
  name: string;
  nameMr?: string;
  description: string;
  icon: string;
  earnedAt: Date | string;
}

// ─── Certificate ──────────────────────────────────────────────────────────────

export interface Certificate {
  id: string;
  certificateId: string; // CERT-2027-00001
  volunteerUid: string;
  volunteerName: string;
  volunteerId: string;
  shiftsCompleted: number;
  trainingCompleted: number;
  totalPoints: number;
  issuedAt: Date | string;
  issuedBy: string;
  verificationURL: string;
  isValid: boolean;
}

// ─── Audit Log ───────────────────────────────────────────────────────────────

export interface AuditLog {
  id: string;
  action: string;
  actorUid: string;
  actorName: string;
  actorRole: UserRole;
  targetUid?: string;
  targetName?: string;
  details: Record<string, unknown>;
  timestamp: Date | string;
}

// ─── Allocation Engine ────────────────────────────────────────────────────────

export interface AllocationCandidate {
  uid: string;
  name: string;
  skills: string[];
  language: string;
  currentLat?: number;
  currentLng?: number;
  targetLat: number;
  targetLng: number;
  distanceKm: number;
  score: number;
  reasons: string[];
  isAvailable: boolean;
  currentAssignment?: string;
  status: 'recommended' | 'possible' | 'unavailable';
}

export interface AllocationRequest {
  zoneId: string;
  roleRequired: string;
  requiredSkills?: string[];
  requiredLanguage?: string;
  targetLat: number;
  targetLng: number;
  requiredCount: number;
  date: string;
  shiftId: ShiftId;
}

// ─── UI State Types ───────────────────────────────────────────────────────────

export interface LoadingState {
  loading: boolean;
  error: string | null;
}

export type TabBarItem = {
  name: string;
  label: string;
  icon: string;
};
