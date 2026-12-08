/**
 * KumbhSevak — Demo / Seed Data
 *
 * ⚠️ DEMO MODE — All data below is simulated for demonstration purposes.
 * Coordinates are illustrative and do not represent actual live tracking.
 * This data is NOT connected to real volunteer identities.
 */

import { ZONES } from './Config';

export const DEMO_DISCLAIMER =
  '⚠️ DEMO MODE — All volunteer locations and data shown are simulated for demonstration. Not real live tracking.';

// ─── Demo Users ───────────────────────────────────────────────────────────────

export const DEMO_CREDENTIALS = {
  zonal: { email: 'zonal.head@kumbhsevak.demo', password: 'Demo@2027', name: 'Shri Rajendra Patil', volunteerId: 'KS-ZH-001' },
  leader1: { email: 'leader1@kumbhsevak.demo', password: 'Demo@2027', name: 'Smt. Priya Kulkarni', volunteerId: 'KS-GL-001' },
  leader2: { email: 'leader2@kumbhsevak.demo', password: 'Demo@2027', name: 'Shri Anil Deshmukh', volunteerId: 'KS-GL-002' },
  leader3: { email: 'leader3@kumbhsevak.demo', password: 'Demo@2027', name: 'Smt. Meera Joshi', volunteerId: 'KS-GL-003' },
  volunteer1: { email: 'volunteer1@kumbhsevak.demo', password: 'Demo@2027', name: 'Rahul Sharma', volunteerId: 'KS-2027-00001' },
  volunteer2: { email: 'volunteer2@kumbhsevak.demo', password: 'Demo@2027', name: 'Sunita Pawar', volunteerId: 'KS-2027-00002' },
};

// ─── Demo Volunteers (25 simulated) ──────────────────────────────────────────

export const DEMO_VOLUNTEERS = [
  { name: 'Rahul Sharma', age: 24, zone: 'ramkund', group: 'group_ramkund_1', skills: ['First Aid', 'CPR'], language: 'hi', lat: 19.9981, lng: 73.7902, status: 'on_duty' },
  { name: 'Sunita Pawar', age: 29, zone: 'ramkund', group: 'group_ramkund_1', skills: ['Translation (Marathi)', 'Help Desk'], language: 'mr', lat: 19.9970, lng: 73.7895, status: 'available' },
  { name: 'Amit Kulkarni', age: 32, zone: 'ramkund', group: 'group_ramkund_1', skills: ['Crowd Control'], language: 'mr', lat: 19.9965, lng: 73.7910, status: 'on_duty' },
  { name: 'Deepika Nair', age: 27, zone: 'ramkund', group: 'group_ramkund_2', skills: ['Medical Assistance', 'First Aid'], language: 'en', lat: 19.9988, lng: 73.7880, status: 'available' },
  { name: 'Vishal Thorat', age: 31, zone: 'ramkund', group: 'group_ramkund_2', skills: ['Traffic Management'], language: 'mr', lat: 19.9960, lng: 73.7920, status: 'on_duty' },
  { name: 'Anjali Bhosale', age: 23, zone: 'panchavati', group: 'group_panchavati_1', skills: ['Translation (Hindi)', 'Help Desk'], language: 'hi', lat: 19.9990, lng: 73.7918, status: 'available' },
  { name: 'Sanjay Jadhav', age: 28, zone: 'panchavati', group: 'group_panchavati_1', skills: ['Logistics', 'Crowd Control'], language: 'mr', lat: 19.9984, lng: 73.7924, status: 'on_duty' },
  { name: 'Pooja Deshmukh', age: 26, zone: 'tapovan', group: 'group_tapovan_1', skills: ['First Aid', 'CPR'], language: 'mr', lat: 20.0048, lng: 73.7768, status: 'available' },
  { name: 'Nikhil Gaikwad', age: 33, zone: 'tapovan', group: 'group_tapovan_1', skills: ['Driving', 'Logistics'], language: 'mr', lat: 20.0056, lng: 73.7760, status: 'on_duty' },
  { name: 'Rekha Shinde', age: 25, zone: 'trimbakeshwar', group: 'group_trimbak_1', skills: ['Translation (English)', 'Help Desk'], language: 'en', lat: 19.9348, lng: 73.5305, status: 'available' },
  { name: 'Mahesh Wagh', age: 30, zone: 'trimbakeshwar', group: 'group_trimbak_1', skills: ['Crowd Control', 'Traffic Management'], language: 'mr', lat: 19.9338, lng: 73.5296, status: 'on_duty' },
  { name: 'Kavita Mane', age: 29, zone: 'medical', group: 'group_medical_1', skills: ['Medical Assistance', 'First Aid', 'CPR'], language: 'mr', lat: 20.0014, lng: 73.7854, status: 'on_duty' },
  { name: 'Rohit Patil', age: 27, zone: 'medical', group: 'group_medical_1', skills: ['Medical Assistance', 'First Aid'], language: 'hi', lat: 20.0008, lng: 73.7847, status: 'on_duty' },
  { name: 'Shalini Moghe', age: 24, zone: 'ramkund', group: 'group_ramkund_1', skills: ['Help Desk', 'Translation (Marathi)'], language: 'mr', lat: 19.9975, lng: 73.7900, status: 'available' },
  { name: 'Tejas Kale', age: 31, zone: 'panchavati', group: 'group_panchavati_1', skills: ['IT Support', 'Logistics'], language: 'en', lat: 19.9986, lng: 73.7916, status: 'available' },
  { name: 'Nisha Ghule', age: 22, zone: 'tapovan', group: 'group_tapovan_1', skills: ['Cooking', 'Food Distribution'], language: 'mr', lat: 20.0051, lng: 73.7764, status: 'available' },
  { name: 'Pradip Doke', age: 36, zone: 'trimbakeshwar', group: 'group_trimbak_1', skills: ['Crowd Control', 'Public Speaking'], language: 'mr', lat: 19.9345, lng: 73.5302, status: 'on_duty' },
  { name: 'Manisha Sarode', age: 28, zone: 'medical', group: 'group_medical_1', skills: ['CPR', 'Health Support'], language: 'hi', lat: 20.0012, lng: 73.7851, status: 'available' },
  { name: 'Akash Chavan', age: 25, zone: 'ramkund', group: 'group_ramkund_2', skills: ['Crowd Control'], language: 'mr', lat: 19.9968, lng: 73.7892, status: 'on_duty' },
  { name: 'Priti Kamble', age: 30, zone: 'panchavati', group: 'group_panchavati_1', skills: ['Lost & Found', 'Help Desk'], language: 'mr', lat: 19.9988, lng: 73.7914, status: 'available' },
  { name: 'Suresh Tambe', age: 34, zone: 'ramkund', group: 'group_ramkund_2', skills: ['Traffic Management', 'Driving'], language: 'mr', lat: 19.9962, lng: 73.7916, status: 'on_duty' },
  { name: 'Vaishnavi Dhake', age: 23, zone: 'tapovan', group: 'group_tapovan_1', skills: ['Translation (Hindi)', 'Help Desk'], language: 'hi', lat: 20.0053, lng: 73.7762, status: 'available' },
  { name: 'Ganesh Sutar', age: 29, zone: 'trimbakeshwar', group: 'group_trimbak_1', skills: ['Logistics', 'Crowd Control'], language: 'mr', lat: 19.9340, lng: 73.5298, status: 'available' },
  { name: 'Lata Pawar', age: 26, zone: 'medical', group: 'group_medical_1', skills: ['Hospitality', 'Health Support'], language: 'mr', lat: 20.0016, lng: 73.7856, status: 'on_duty' },
  { name: 'Kiran Bhangare', age: 32, zone: 'ramkund', group: 'group_ramkund_2', skills: ['Photography', 'IT Support'], language: 'en', lat: 19.9971, lng: 73.7905, status: 'available' },
];

// ─── Demo Incidents ───────────────────────────────────────────────────────────

export const DEMO_INCIDENTS = [
  {
    incidentId: 'INC-2027-00001',
    category: 'crowd',
    description: 'High crowd density reported near Ramkund Ghat. Requesting additional crowd management volunteers.',
    severity: 'high' as const,
    status: 'In Progress' as const,
    zone: 'ramkund',
    lat: 19.9980,
    lng: 73.7900,
    reportedBy: 'Rahul Sharma',
    isDemo: true,
  },
  {
    incidentId: 'INC-2027-00002',
    category: 'medical',
    description: 'Elderly pilgrim collapsed near Panchavati entrance. Medical assistance required.',
    severity: 'critical' as const,
    status: 'Acknowledged' as const,
    zone: 'panchavati',
    lat: 19.9988,
    lng: 73.7914,
    reportedBy: 'Anjali Bhosale',
    isDemo: true,
  },
  {
    incidentId: 'INC-2027-00003',
    category: 'lost_person',
    description: 'Child separated from family near Tapovan. Description: 8-year-old boy, blue shirt.',
    severity: 'high' as const,
    status: 'Assigned' as const,
    zone: 'tapovan',
    lat: 20.0050,
    lng: 73.7765,
    reportedBy: 'Pooja Deshmukh',
    isDemo: true,
  },
  {
    incidentId: 'INC-2027-00004',
    category: 'safety',
    description: 'Slippery steps reported near Trimbakeshwar temple entrance.',
    severity: 'medium' as const,
    status: 'Reported' as const,
    zone: 'trimbakeshwar',
    lat: 19.9342,
    lng: 73.5300,
    reportedBy: 'Mahesh Wagh',
    isDemo: true,
  },
  {
    incidentId: 'INC-2027-00005',
    category: 'medical',
    description: 'Heat exhaustion case at medical camp.',
    severity: 'medium' as const,
    status: 'Resolved' as const,
    zone: 'medical',
    lat: 20.0010,
    lng: 73.7850,
    reportedBy: 'Kavita Mane',
    isDemo: true,
  },
];

// ─── Demo Staffing (for shortage scenario) ────────────────────────────────────

export const DEMO_STAFFING = {
  date: '2027-08-15',
  shift: 'morning' as const,
  zones: [
    { zoneId: 'trimbakeshwar', required: 150, assigned: 142 },
    { zoneId: 'ramkund', required: 200, assigned: 148 },  // ← SHORTAGE SCENARIO
    { zoneId: 'tapovan', required: 100, assigned: 97 },
    { zoneId: 'panchavati', required: 120, assigned: 115 },
    { zoneId: 'medical', required: 80, assigned: 76 },
  ],
};

// ─── Demo Training Modules ────────────────────────────────────────────────────

export const DEMO_TRAINING_MODULES = [
  {
    id: 'training_orientation',
    title: 'Kumbh Mela Volunteer Orientation',
    titleHi: 'कुंभ मेला स्वयंसेवक अभिमुखीकरण',
    titleMr: 'कुंभ मेळा स्वयंसेवक अभिमुखीकरण',
    description: 'Introduction to Nashik Kumbh Mela 2027, your role as a volunteer, expected conduct, and event protocols.',
    isMandatory: true,
    durationMinutes: 30,
    passingScore: 70,
    order: 1,
    quizQuestions: [
      { id: 'q1', question: 'What is the primary duty of a KumbhSevak volunteer?', options: ['Collect donations', 'Ensure pilgrim safety and smooth operations', 'Manage vendor stalls', 'Control media access'], correctIndex: 1 },
      { id: 'q2', question: 'Which channel do you use to report an emergency?', options: ['Personal phone', 'Social media', 'The SOS button in KumbhSevak app', 'Newspaper'], correctIndex: 2 },
      { id: 'q3', question: 'When should you share your location?', options: ['Never', 'Only when explicitly requested', 'Always while on duty with consent', 'Only during emergencies'], correctIndex: 2 },
    ],
  },
  {
    id: 'training_safety',
    title: 'Crowd Safety and Emergency Response',
    titleHi: 'भीड़ सुरक्षा और आपात प्रतिक्रिया',
    titleMr: 'गर्दी सुरक्षा आणि आपत्कालीन प्रतिसाद',
    description: 'Identifying and managing crowd risks, emergency escalation procedures, and coordination with medical teams.',
    isMandatory: true,
    durationMinutes: 45,
    passingScore: 75,
    order: 2,
    quizQuestions: [
      { id: 'q1', question: 'What is the first action when a crowd becomes dangerously dense?', options: ['Call media', 'Open exits and direct crowd flow', 'Wait for instructions', 'Take photos'], correctIndex: 1 },
      { id: 'q2', question: 'Who do you notify first in case of a medical emergency?', options: ['Zonal Head', 'Your Group Leader', 'Police', 'The press'], correctIndex: 1 },
    ],
  },
  {
    id: 'training_firstaid',
    title: 'Basic First Aid for Mass Events',
    titleHi: 'सामूहिक कार्यक्रमों के लिए प्राथमिक चिकित्सा',
    titleMr: 'सामूहिक कार्यक्रमांसाठी प्राथमिक प्रथमोपचार',
    description: 'Basic first aid skills relevant to mass gatherings: heat exhaustion, falls, respiratory emergencies.',
    isMandatory: false,
    durationMinutes: 60,
    passingScore: 80,
    order: 3,
    quizQuestions: [
      { id: 'q1', question: 'Signs of heat exhaustion include:', options: ['Cold and clammy skin, rapid pulse', 'Hot dry skin, confusion', 'Normal pulse and body temperature', 'Increased appetite'], correctIndex: 0 },
    ],
  },
  {
    id: 'training_communication',
    title: 'Communication Protocols and Multilingual Support',
    titleHi: 'संचार प्रोटोकॉल और बहुभाषी समर्थन',
    titleMr: 'संवाद प्रोटोकॉल आणि बहुभाषिक समर्थन',
    description: 'Effective communication with pilgrims, using the translation features, and reporting protocols.',
    isMandatory: false,
    durationMinutes: 20,
    passingScore: 70,
    order: 4,
    quizQuestions: [],
  },
  {
    id: 'training_lostfound',
    title: 'Lost & Found and Missing Person Protocols',
    titleHi: 'खोया-पाया और लापता व्यक्ति प्रोटोकॉल',
    titleMr: 'हरवलेल्या व्यक्तींचे प्रोटोकॉल',
    description: 'How to handle missing person reports, case management, and information handling with privacy safeguards.',
    isMandatory: false,
    durationMinutes: 25,
    passingScore: 70,
    order: 5,
    quizQuestions: [],
  },
];

// ─── Demo Leaderboard ─────────────────────────────────────────────────────────

export const DEMO_LEADERBOARD = [
  { rank: 1, name: 'Kavita Mane', volunteerId: 'KS-2027-00012', zone: 'Medical Camps', points: 420, badges: 5 },
  { rank: 2, name: 'Rahul Sharma', volunteerId: 'KS-2027-00001', zone: 'Ramkund', points: 385, badges: 4 },
  { rank: 3, name: 'Pooja Deshmukh', volunteerId: 'KS-2027-00008', zone: 'Tapovan', points: 310, badges: 3 },
  { rank: 4, name: 'Anjali Bhosale', volunteerId: 'KS-2027-00006', zone: 'Panchavati', points: 295, badges: 3 },
  { rank: 5, name: 'Rohit Patil', volunteerId: 'KS-2027-00013', zone: 'Medical Camps', points: 280, badges: 3 },
  { rank: 6, name: 'Sanjay Jadhav', volunteerId: 'KS-2027-00007', zone: 'Panchavati', points: 265, badges: 2 },
  { rank: 7, name: 'Mahesh Wagh', volunteerId: 'KS-2027-00011', zone: 'Trimbakeshwar', points: 250, badges: 2 },
  { rank: 8, name: 'Deepika Nair', volunteerId: 'KS-2027-00004', zone: 'Ramkund', points: 235, badges: 2 },
  { rank: 9, name: 'Nikhil Gaikwad', volunteerId: 'KS-2027-00009', zone: 'Tapovan', points: 220, badges: 2 },
  { rank: 10, name: 'Priti Kamble', volunteerId: 'KS-2027-00020', zone: 'Panchavati', points: 205, badges: 1 },
];
