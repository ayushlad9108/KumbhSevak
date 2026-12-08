/**
 * KumbhSevak — Application Configuration
 * Nashik Kumbh Mela 2027
 */

export const APP_CONFIG = {
  appName: 'KumbhSevak',
  appNameDevanagari: 'कुंभसेवक',
  eventName: 'Nashik Kumbh Mela 2027',
  eventYear: 2027,
  organization: 'Nashik District Administration',
  supportEmail: 'support@kumbhsevak.gov.in',
  demoMode: true, // Set to false for production
};

export const SHIFTS = [
  { id: 'morning', label: 'Morning Shift', labelMr: 'सकाळची पाळी', labelHi: 'सुबह की पाली', startTime: '06:00', endTime: '14:00' },
  { id: 'afternoon', label: 'Afternoon Shift', labelMr: 'दुपारची पाळी', labelHi: 'दोपहर की पाली', startTime: '14:00', endTime: '22:00' },
  { id: 'night', label: 'Night Shift', labelMr: 'रात्रीची पाळी', labelHi: 'रात की पाली', startTime: '22:00', endTime: '06:00' },
];

export const ZONES = [
  { id: 'trimbakeshwar', name: 'Trimbakeshwar', nameHi: 'त्र्यंबकेश्वर', nameMr: 'त्र्यंबकेश्वर', lat: 19.9342, lng: 73.5300, color: '#8B321F', capacity: 150 },
  { id: 'ramkund', name: 'Ramkund', nameHi: 'रामकुंड', nameMr: 'रामकुंड', lat: 19.9975, lng: 73.7898, color: '#D97732', capacity: 200 },
  { id: 'tapovan', name: 'Tapovan', nameHi: 'तपोवन', nameMr: 'तपोवन', lat: 20.0053, lng: 73.7765, color: '#2D7A4F', capacity: 100 },
  { id: 'panchavati', name: 'Panchavati', nameHi: 'पंचवटी', nameMr: 'पंचवटी', lat: 19.9986, lng: 73.7916, color: '#1A5276', capacity: 120 },
  { id: 'medical', name: 'Medical Camps', nameHi: 'चिकित्सा शिविर', nameMr: 'वैद्यकीय शिबिर', lat: 20.0010, lng: 73.7850, color: '#CC1A1A', capacity: 80 },
];

export const ROLES_IN_ZONE = [
  'Crowd Management',
  'Help Desk',
  'Transport',
  'Food Distribution',
  'Sanitation',
  'Lost & Found',
  'Hospitality',
  'Health Support',
];

export const SKILLS = [
  'First Aid',
  'CPR',
  'Crowd Control',
  'Translation (Hindi)',
  'Translation (English)',
  'Translation (Marathi)',
  'Swimming',
  'Traffic Management',
  'Medical Assistance',
  'Public Speaking',
  'Photography',
  'IT Support',
  'Logistics',
  'Cooking',
  'Driving',
];

export const LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिंदी' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
];

export const INCIDENT_CATEGORIES = [
  { id: 'medical', label: 'Medical Emergency', labelMr: 'वैद्यकीय आपत्कालीन', labelHi: 'चिकित्सा आपातकाल', severity: 'critical', color: '#CC1A1A' },
  { id: 'crowd', label: 'Crowd Management', labelMr: 'गर्दी व्यवस्थापन', labelHi: 'भीड़ प्रबंधन', severity: 'high', color: '#D97732' },
  { id: 'lost_person', label: 'Lost Person', labelMr: 'हरवलेली व्यक्ती', labelHi: 'लापता व्यक्ति', severity: 'high', color: '#B85C00' },
  { id: 'safety', label: 'Safety Concern', labelMr: 'सुरक्षा समस्या', labelHi: 'सुरक्षा चिंता', severity: 'medium', color: '#D97732' },
  { id: 'other', label: 'Other Emergency', labelMr: 'इतर आपत्कालीन', labelHi: 'अन्य आपातकाल', severity: 'low', color: '#9E8C77' },
];

export const INCIDENT_STATUSES = ['Reported', 'Acknowledged', 'Assigned', 'In Progress', 'Escalated', 'Resolved', 'Closed'] as const;

export const VERIFICATION_STATUSES = ['unverified', 'pending', 'approved', 'rejected'] as const;

export const USER_ROLES = ['volunteer', 'leader', 'zonal'] as const;

export const POINTS_CONFIG = {
  attendance: 10,        // Per shift attended
  taskComplete: 25,      // Per task completed
  trainingModule: 50,    // Per training module completed
  trainingQuiz: 20,      // Per quiz passed
  sosResponse: 30,       // For responding to SOS
  referral: 15,          // For referring another volunteer
};

export const CERTIFICATE_ELIGIBILITY = {
  minShifts: 5,
  requiredTrainingModules: 3,
  verifiedStatus: 'approved' as const,
};

// Escalation timers (minutes)
export const ESCALATION_TIMERS = {
  volunteerToLeader: 5,
  leaderToZonal: 15,
  zonalToControl: 30,
};

export const NASHIK_CENTER = {
  lat: 19.9975,
  lng: 73.7898,
};
