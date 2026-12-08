/**
 * KumbhSevak — Multilingual Translation Service
 *
 * Provides static translations for critical UI strings.
 * For dynamic content, an external translation API can be configured.
 * Always preserves original text alongside translation.
 */

export type Language = 'en' | 'hi' | 'mr';

// ─── Static Translation Dictionary ───────────────────────────────────────────

type TranslationKey =
  | 'welcome'
  | 'dashboard'
  | 'shifts'
  | 'assignments'
  | 'attendance'
  | 'training'
  | 'rewards'
  | 'emergency'
  | 'sos'
  | 'map'
  | 'profile'
  | 'notifications'
  | 'sign_in'
  | 'sign_out'
  | 'register'
  | 'submit'
  | 'cancel'
  | 'confirm'
  | 'save'
  | 'loading'
  | 'error'
  | 'success'
  | 'offline'
  | 'verified'
  | 'pending'
  | 'rejected'
  | 'on_duty'
  | 'available'
  | 'shift_morning'
  | 'shift_afternoon'
  | 'shift_night'
  | 'sos_title'
  | 'sos_confirm'
  | 'incident_reported'
  | 'location_sharing'
  | 'zone'
  | 'group'
  | 'leader'
  | 'volunteer'
  | 'certificate'
  | 'leaderboard'
  | 'check_in'
  | 'check_out'
  | 'scan_qr';

const translations: Record<TranslationKey, Record<Language, string>> = {
  welcome: { en: 'Welcome', hi: 'स्वागत है', mr: 'स्वागत आहे' },
  dashboard: { en: 'Dashboard', hi: 'डैशबोर्ड', mr: 'डॅशबोर्ड' },
  shifts: { en: 'Shifts', hi: 'पाली', mr: 'पाळ्या' },
  assignments: { en: 'Assignments', hi: 'कार्यभार', mr: 'नियुक्त्या' },
  attendance: { en: 'Attendance', hi: 'उपस्थिति', mr: 'उपस्थिती' },
  training: { en: 'Training', hi: 'प्रशिक्षण', mr: 'प्रशिक्षण' },
  rewards: { en: 'Rewards', hi: 'पुरस्कार', mr: 'बक्षिसे' },
  emergency: { en: 'Emergency', hi: 'आपातकाल', mr: 'आपत्कालीन' },
  sos: { en: 'SOS', hi: 'SOS', mr: 'SOS' },
  map: { en: 'Map', hi: 'नक्शा', mr: 'नकाशा' },
  profile: { en: 'Profile', hi: 'प्रोफ़ाइल', mr: 'प्रोफाइल' },
  notifications: { en: 'Notifications', hi: 'सूचनाएँ', mr: 'सूचना' },
  sign_in: { en: 'Sign In', hi: 'साइन इन करें', mr: 'साइन इन करा' },
  sign_out: { en: 'Sign Out', hi: 'साइन आउट', mr: 'साइन आउट' },
  register: { en: 'Register', hi: 'पंजीकरण करें', mr: 'नोंदणी करा' },
  submit: { en: 'Submit', hi: 'जमा करें', mr: 'सादर करा' },
  cancel: { en: 'Cancel', hi: 'रद्द करें', mr: 'रद्द करा' },
  confirm: { en: 'Confirm', hi: 'पुष्टि करें', mr: 'पुष्टी करा' },
  save: { en: 'Save', hi: 'सहेजें', mr: 'जतन करा' },
  loading: { en: 'Loading...', hi: 'लोड हो रहा है...', mr: 'लोड होत आहे...' },
  error: { en: 'Error', hi: 'त्रुटि', mr: 'त्रुटी' },
  success: { en: 'Success', hi: 'सफलता', mr: 'यश' },
  offline: { en: 'Offline — changes will sync when connected', hi: 'ऑफलाइन — कनेक्ट होने पर सिंक होगा', mr: 'ऑफलाइन — कनेक्ट झाल्यावर सिंक होईल' },
  verified: { en: 'Verified', hi: 'सत्यापित', mr: 'सत्यापित' },
  pending: { en: 'Pending', hi: 'लंबित', mr: 'प्रलंबित' },
  rejected: { en: 'Rejected', hi: 'अस्वीकृत', mr: 'नाकारले' },
  on_duty: { en: 'On Duty', hi: 'ड्यूटी पर', mr: 'कर्तव्यावर' },
  available: { en: 'Available', hi: 'उपलब्ध', mr: 'उपलब्ध' },
  shift_morning: { en: 'Morning Shift (6:00–14:00)', hi: 'सुबह की पाली (6:00–14:00)', mr: 'सकाळची पाळी (6:00–14:00)' },
  shift_afternoon: { en: 'Afternoon Shift (14:00–22:00)', hi: 'दोपहर की पाली (14:00–22:00)', mr: 'दुपारची पाळी (14:00–22:00)' },
  shift_night: { en: 'Night Shift (22:00–6:00)', hi: 'रात की पाली (22:00–6:00)', mr: 'रात्रीची पाळी (22:00–6:00)' },
  sos_title: { en: 'Emergency SOS', hi: 'आपातकालीन SOS', mr: 'आपत्कालीन SOS' },
  sos_confirm: {
    en: 'This will alert your group leader and zonal head immediately. Only use this for genuine emergencies.',
    hi: 'यह आपके समूह नेता और क्षेत्र प्रमुख को तुरंत सतर्क करेगा। केवल वास्तविक आपात स्थिति के लिए उपयोग करें।',
    mr: 'हे तुमच्या गट नेत्याला आणि क्षेत्रीय प्रमुखाला त्वरित सतर्क करेल। केवळ खऱ्या आपत्कालीन परिस्थितीत वापरा।',
  },
  incident_reported: { en: 'Incident reported successfully', hi: 'घटना सफलतापूर्वक दर्ज की गई', mr: 'घटना यशस्वीरित्या नोंदवली गेली' },
  location_sharing: { en: 'Location Sharing', hi: 'स्थान साझाकरण', mr: 'स्थान सामायिकरण' },
  zone: { en: 'Zone', hi: 'क्षेत्र', mr: 'झोन' },
  group: { en: 'Group', hi: 'समूह', mr: 'गट' },
  leader: { en: 'Group Leader', hi: 'समूह नेता', mr: 'गट नेता' },
  volunteer: { en: 'Volunteer', hi: 'स्वयंसेवक', mr: 'स्वयंसेवक' },
  certificate: { en: 'Certificate', hi: 'प्रमाण पत्र', mr: 'प्रमाणपत्र' },
  leaderboard: { en: 'Leaderboard', hi: 'लीडरबोर्ड', mr: 'लीडरबोर्ड' },
  check_in: { en: 'Check In', hi: 'चेक इन', mr: 'चेक इन' },
  check_out: { en: 'Check Out', hi: 'चेक आउट', mr: 'चेक आउट' },
  scan_qr: { en: 'Scan QR Code', hi: 'QR कोड स्कैन करें', mr: 'QR कोड स्कॅन करा' },
};

export function t(key: TranslationKey, lang: Language = 'en'): string {
  return translations[key]?.[lang] ?? translations[key]?.en ?? key;
}

export function tMulti(key: TranslationKey): { en: string; hi: string; mr: string } {
  return {
    en: translations[key]?.en ?? key,
    hi: translations[key]?.hi ?? key,
    mr: translations[key]?.mr ?? key,
  };
}

// ─── Emergency Phrases ────────────────────────────────────────────────────────

export const EMERGENCY_PHRASES: Record<Language, string[]> = {
  en: [
    'I need medical help',
    'There is a crowd emergency',
    'A person is missing',
    'There is a safety hazard',
    'I need evacuation assistance',
  ],
  hi: [
    'मुझे चिकित्सा सहायता चाहिए',
    'भीड़ की आपात स्थिति है',
    'एक व्यक्ति लापता है',
    'यहाँ सुरक्षा का खतरा है',
    'मुझे निकासी की सहायता चाहिए',
  ],
  mr: [
    'मला वैद्यकीय मदत हवी आहे',
    'गर्दीची आपत्कालीन परिस्थिती आहे',
    'एक व्यक्ती हरवली आहे',
    'येथे सुरक्षा धोका आहे',
    'मला निर्वासन सहाय्य हवे आहे',
  ],
};

export function getTranslationDisclaimer(lang: Language): string {
  const disclaimers: Record<Language, string> = {
    en: 'Translation provided for reference. Always verify critical instructions with an authorized officer.',
    hi: 'अनुवाद संदर्भ के लिए प्रदान किया गया है। महत्वपूर्ण निर्देशों को हमेशा अधिकृत अधिकारी से सत्यापित करें।',
    mr: 'अनुवाद संदर्भासाठी दिला आहे. महत्त्वाच्या सूचना नेहमी अधिकृत अधिकाऱ्याकडून सत्यापित करा.',
  };
  return disclaimers[lang];
}
