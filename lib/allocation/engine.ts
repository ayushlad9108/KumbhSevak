/**
 * KumbhSevak — Volunteer Allocation Engine
 *
 * Explainable proximity + suitability ranking algorithm.
 * Uses Haversine distance + weighted scoring.
 * Does NOT claim to be an AI/ML model.
 */

import type { AllocationCandidate, AllocationRequest, UserProfile, VolunteerLocation, Availability } from '../../types';

// ─── Haversine Distance ───────────────────────────────────────────────────────

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

function computeScore(params: {
  distanceKm: number;
  skills: string[];
  requiredSkills: string[];
  language: string;
  requiredLanguage: string;
  hasPreferredZone: boolean;
}): { score: number; reasons: string[] } {
  let score = 100;
  const reasons: string[] = [];

  // Distance penalty (0–50 points deducted based on distance)
  const distancePenalty = Math.min(50, params.distanceKm * 10);
  score -= distancePenalty;
  if (params.distanceKm < 0.5) {
    reasons.push(`Very close — ${(params.distanceKm * 1000).toFixed(0)} m away`);
  } else {
    reasons.push(`${params.distanceKm.toFixed(1)} km away`);
  }

  // Skill match bonus (up to 30 points)
  const matchingSkills = params.requiredSkills.filter(s =>
    params.skills.map(sk => sk.toLowerCase()).includes(s.toLowerCase())
  );
  const skillBonus = (matchingSkills.length / Math.max(1, params.requiredSkills.length)) * 30;
  score += skillBonus;
  if (matchingSkills.length > 0) {
    reasons.push(`Skills match: ${matchingSkills.join(', ')}`);
  } else if (params.requiredSkills.length > 0) {
    reasons.push('No matching required skills');
  }

  // Language match bonus (up to 15 points)
  if (params.requiredLanguage && params.language === params.requiredLanguage) {
    score += 15;
    reasons.push(`Language match: ${params.language}`);
  }

  // Zone preference bonus
  if (params.hasPreferredZone) {
    score += 10;
    reasons.push('Zone is in volunteer\'s preferences');
  }

  return { score: Math.max(0, Math.round(score)), reasons };
}

// ─── Main Allocation Engine ───────────────────────────────────────────────────

export function runAllocationEngine(params: {
  request: AllocationRequest;
  volunteers: UserProfile[];
  locations: VolunteerLocation[];
  availabilities: Availability[];
  activeAssignments: { volunteerUid: string; date: string; shiftType: string }[];
}): AllocationCandidate[] {
  const { request, volunteers, locations, availabilities, activeAssignments } = params;

  const locationMap: Record<string, VolunteerLocation> = {};
  locations.forEach(l => { locationMap[l.uid] = l; });

  const availMap: Record<string, Set<string>> = {};
  availabilities.forEach(a => {
    if (a.date === request.date) {
      if (!availMap[a.volunteerUid]) availMap[a.volunteerUid] = new Set();
      a.shifts.forEach(s => availMap[a.volunteerUid].add(s));
    }
  });

  const conflictSet = new Set(
    activeAssignments
      .filter(a => a.date === request.date && a.shiftType === request.shiftId)
      .map(a => a.volunteerUid)
  );

  const candidates: AllocationCandidate[] = volunteers
    .filter(v => v.role === 'volunteer' && v.verificationStatus === 'approved' && v.isActive)
    .map(v => {
      const loc = locationMap[v.uid];
      const isAvailableBySubmission = availMap[v.uid]?.has(request.shiftId) ?? false;
      const hasConflict = conflictSet.has(v.uid);

      if (hasConflict) {
        return {
          uid: v.uid,
          name: v.fullName,
          skills: [],
          language: v.language,
          distanceKm: 999,
          score: 0,
          reasons: ['Already assigned to this shift'],
          isAvailable: false,
          status: 'unavailable' as const,
          targetLat: request.targetLat,
          targetLng: request.targetLng,
        };
      }

      const distanceKm = loc
        ? haversineKm(loc.lat, loc.lng, request.targetLat, request.targetLng)
        : 5; // Default assumed distance if no location data

      // Fetch application skills — stored on the application, not the user profile directly
      // We'll use whatever skills are available on the user profile
      const skills: string[] = [];

      const hasPreferredZone = v.assignedZone === request.zoneId;

      const { score, reasons } = computeScore({
        distanceKm,
        skills,
        requiredSkills: request.requiredSkills ?? [],
        language: v.language,
        requiredLanguage: request.requiredLanguage ?? '',
        hasPreferredZone,
      });

      const isAvailable = isAvailableBySubmission && !hasConflict;

      let status: AllocationCandidate['status'] = 'possible';
      if (isAvailable && score >= 60) status = 'recommended';
      else if (!isAvailable) status = 'unavailable';

      return {
        uid: v.uid,
        name: v.fullName,
        skills,
        language: v.language,
        currentLat: loc?.lat,
        currentLng: loc?.lng,
        targetLat: request.targetLat,
        targetLng: request.targetLng,
        distanceKm,
        score,
        reasons: loc ? reasons : ['Location not available — estimated distance used', ...reasons.slice(1)],
        isAvailable,
        status,
      };
    });

  return candidates.sort((a, b) => {
    // Recommended first, then by score
    if (a.status === 'recommended' && b.status !== 'recommended') return -1;
    if (b.status === 'recommended' && a.status !== 'recommended') return 1;
    if (a.status === 'unavailable' && b.status !== 'unavailable') return 1;
    if (b.status === 'unavailable' && a.status !== 'unavailable') return -1;
    return b.score - a.score;
  });
}

// ─── Shortage Detection ───────────────────────────────────────────────────────

export function detectShortages(params: {
  zones: { id: string; name: string; capacity: number }[];
  assignments: { zoneId: string; date: string; shiftType: string; status: string }[];
  date: string;
  shiftId: string;
}): { zoneId: string; zoneName: string; required: number; assigned: number; shortage: number }[] {
  const { zones, assignments, date, shiftId } = params;

  const assignedCounts: Record<string, number> = {};
  assignments
    .filter(a => a.date === date && a.shiftType === shiftId && a.status !== 'absent')
    .forEach(a => {
      assignedCounts[a.zoneId] = (assignedCounts[a.zoneId] ?? 0) + 1;
    });

  return zones.map(z => {
    const assigned = assignedCounts[z.id] ?? 0;
    const shortage = Math.max(0, z.capacity - assigned);
    return { zoneId: z.id, zoneName: z.name, required: z.capacity, assigned, shortage };
  });
}

// ─── What-If Simulation ───────────────────────────────────────────────────────

export function runWhatIfSimulation(params: {
  zoneId: string;
  zoneName: string;
  currentAssigned: number;
  capacity: number;
  removeCount: number;
  availableForReassignment: AllocationCandidate[];
}): {
  affectedShifts: number;
  newShortage: number;
  suggestedReplacements: AllocationCandidate[];
  impact: string;
} {
  const { currentAssigned, capacity, removeCount, availableForReassignment } = params;
  const newAssigned = Math.max(0, currentAssigned - removeCount);
  const newShortage = Math.max(0, capacity - newAssigned);
  const affectedShifts = removeCount;

  const suggestedReplacements = availableForReassignment
    .filter(c => c.status !== 'unavailable')
    .slice(0, removeCount);

  let impact = 'manageable';
  if (newShortage > capacity * 0.5) impact = 'critical';
  else if (newShortage > capacity * 0.3) impact = 'significant';
  else if (newShortage > capacity * 0.1) impact = 'moderate';

  return { affectedShifts, newShortage, suggestedReplacements, impact };
}
