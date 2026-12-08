# KumbhSevak (कुंभसेवक)
## Smart Volunteer Management & Intelligent Command Coordination Platform
### Nashik Kumbh Mela 2027

> **PROTOTYPE** — This is a demonstration system. Not approved for official government deployment.

---

## Quick Start

### 1. Prerequisites

- Node.js 18 or later
- npm 9 or later
- Expo CLI: `npm install -g expo-cli` (or use `npx expo`)
- A Firebase project (Firestore + Authentication + Storage enabled)
- Expo Go app on Android/iOS for mobile testing

### 2. Clone & Install

```bash
cd KumbhSevak
npm install
```

### 3. Configure Firebase

Copy `.env.example` to `.env` and fill in your Firebase project credentials:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 4. Firebase Setup

In your Firebase Console:
1. Enable **Email/Password** authentication
2. Create a **Firestore** database (start in test mode for development)
3. Enable **Storage**
4. Deploy **Firestore Security Rules**: copy `firestore.rules` content to Firebase Console → Firestore → Rules

### 5. Seed Demo Data

```bash
npx tsx scripts/seed.ts
```

This creates the demo accounts and populates training modules and zones.

### 6. Run the Application

**Web browser:**
```bash
npx expo start --web
```

**Android (Expo Go):**
```bash
npx expo start
```
Scan the QR code with the Expo Go app.

---

## Demo Credentials

| Role | Email | Password | Description |
|------|-------|----------|-------------|
| Zonal Head | zonal.head@kumbhsevak.demo | Demo@2027 | Full command center access |
| Group Leader | leader1@kumbhsevak.demo | Demo@2027 | Ramkund zone team leader |
| Group Leader | leader2@kumbhsevak.demo | Demo@2027 | Panchavati zone team leader |
| Volunteer | volunteer1@kumbhsevak.demo | Demo@2027 | Demo volunteer (Rahul Sharma) |
| Volunteer | volunteer2@kumbhsevak.demo | Demo@2027 | Demo volunteer (Sunita Pawar) |

> **Note:** These credentials only work after running the seed script against your Firebase project.
> For quick UI exploration without Firebase, the app shows demo data with clearly labelled banners.

---

## Implemented Features

### Authentication & Registration
- [x] Email/password Firebase authentication
- [x] Role-based routing (Volunteer / Group Leader / Zonal Head)
- [x] Multi-step volunteer registration (5 steps)
- [x] Document upload (image/PDF)
- [x] Selfie capture via camera or gallery
- [x] Multilingual language selection (EN/HI/MR)
- [x] Emergency contact collection
- [x] Skills and zone preference selection

### Volunteer Dashboard
- [x] Role-aware welcome dashboard
- [x] Verification status display
- [x] Upcoming shift display
- [x] Current duty status
- [x] Quick action grid
- [x] SOS button with prominent placement
- [x] Pull-to-refresh

### Identity Verification
- [x] Document upload and status tracking
- [x] Selfie capture
- [x] Verification states (Unverified / Pending / Approved / Rejected)
- [x] QR-based digital identity card
- [x] Manual review interface (via Firestore updates)
- [x] Unique volunteer ID (KS-2027-XXXXX format)

### Shifts & Availability
- [x] 3-shift system (Morning 6–14 / Afternoon 14–22 / Night 22–6)
- [x] Availability submission with date + shift selection
- [x] Assignment viewing with zone, role, and shift details
- [x] Status tracking (assigned / confirmed / on_duty / completed)

### QR Attendance
- [x] Personal volunteer QR code display
- [x] QR scanning with expo-camera
- [x] Duplicate attendance prevention
- [x] Attendance history
- [x] +10 points per check-in

### GPS Location
- [x] Explicit permission request with explanation
- [x] Current location display
- [x] Location sharing toggle (consent-based)
- [x] Location stored to Firestore (volunteerLocations collection)
- [x] Nearby team members (demo data)
- [x] Clear demo/live data distinction

### SOS Emergency System
- [x] Prominent emergency button
- [x] 5 incident categories (Medical / Crowd / Lost Person / Safety / Other)
- [x] Quick phrase input (3 languages)
- [x] GPS coordinates captured on submission
- [x] Incident record created in Firestore
- [x] Group leader notification via notifications collection
- [x] Incident ID generated
- [x] Post-submission status screen

### Training System
- [x] 5 training modules (2 mandatory, 3 optional)
- [x] Quiz system with per-question answer tracking
- [x] Pass/fail scoring with configurable passing percentage
- [x] Completion tracking in Firestore
- [x] Points awarded on completion (+50 module, +20 quiz pass)
- [x] Progress bar

### Rewards & Leaderboard
- [x] Point-based rewards from real activities
- [x] Activity history
- [x] Points breakdown by category
- [x] Demo leaderboard (top 10)
- [x] Certificate eligibility checking
- [x] Certificate display with QR verification code

### Group Leader Portal
- [x] Overview dashboard with team stats
- [x] Zone staffing visualization
- [x] Team member list with search and status filters
- [x] Skill display per volunteer
- [x] Task creation and assignment
- [x] Task status management
- [x] Incident management (acknowledge / escalate / resolve)
- [x] Team map with zone-based filtering (demo locations)
- [x] Audit log writes for key actions

### Zonal Command Center
- [x] Premium dark-theme government-grade interface
- [x] Live indicator
- [x] Staffing shortage alert banner
- [x] Zone-wise staffing bars with shortage highlighting
- [x] Active incident cards
- [x] Stat cards (registered / verified / on-duty / available / incidents)
- [x] Analytics dashboard with bar/line/pie charts (Recharts on web, native bars on mobile)
- [x] Staffing, incident trend, and role distribution charts
- [x] Zone management with detailed zone view
- [x] Volunteer Allocation Engine (proximity + suitability scoring)
- [x] Shortage detection algorithm
- [x] Approval-gated reassignment
- [x] What-If simulation with counter controls
- [x] Incident management with full escalation chain
- [x] Lost & Found case management (privacy-restricted)

### Intelligent Allocation Engine
- [x] Haversine distance calculation
- [x] Skill match scoring (+30 bonus)
- [x] Language match scoring (+15 bonus)
- [x] Zone preference bonus (+10)
- [x] Availability filtering
- [x] Conflict detection (assigned shifts)
- [x] Transparent explanation per candidate ("reasons" field)
- [x] Ranked results (Recommended / Possible / Unavailable)
- [x] Approval required before actual reassignment
- [x] Clearly labelled as rule-based algorithm, not AI/ML

### Multilingual Support
- [x] English, Hindi (हिंदी), Marathi (मराठी) throughout
- [x] Language selection on registration
- [x] Emergency phrases in all 3 languages
- [x] Translation disclaimer for safety-critical text
- [x] Static translation dictionary for UI strings

### Offline Resilience
- [x] AsyncStorage-based queue (submit_availability, update_location, record_attendance, create_incident)
- [x] Caching for assignments, emergency contacts, training modules
- [x] Offline queue management utilities
- [x] Clear local vs server-confirmed distinction

### Security
- [x] Firebase Authentication
- [x] Role-based Firestore security rules
- [x] Least-privilege access per role
- [x] Audit log writes for key actions
- [x] Identity document access restricted
- [x] Lost & Found details restricted to authorized users
- [x] Consent-based location sharing with toggle
- [x] Environment variables for all credentials
- [x] No hardcoded secrets

### Demo Mode
- [x] 25 demo volunteers with realistic names, skills, zones, coordinates
- [x] 3 group leaders + 1 zonal head
- [x] 5 operational zones (Trimbakeshwar, Ramkund, Tapovan, Panchavati, Medical Camps)
- [x] 5 demo incidents (mixed severity and status)
- [x] Staffing data showing Ramkund shortage scenario
- [x] Leaderboard data
- [x] Training modules
- [x] ⚠️ Demo banner on all screens with simulated data
- [x] Clear "DEMO MODE" labels on all demo data

---

## Known Limitations

1. **Maps**: Interactive map requires a production build with react-native-maps (Android) or Leaflet (web). The current implementation shows zone visualizations and volunteer lists in lieu of a full map render, to maintain cross-platform compatibility without additional native setup.

2. **Background location tracking**: Expo Go does not support background location. Location sharing is foreground-only. This is stated clearly in the UI.

3. **Firebase Cloud Messaging**: Push notifications require a native build and FCM configuration. In-app notifications via Firestore real-time listeners are implemented.

4. **Document storage**: Files are captured locally but storage upload requires Firebase Storage configuration. URIs are stored pending upload implementation.

5. **Seed script**: Requires `tsx` or `ts-node` to run. Firebase Admin SDK would be preferable for production seeding.

6. **Certificate generation**: Certificate display is implemented; PDF generation requires a native or server-side library.

7. **Aadhaar/Biometric verification**: Not implemented and explicitly not claimed. Manual review only.

8. **Firebase node engine warning**: Firebase v11 recommends Node 24. The app runs correctly on Node 22 with warnings.

---

## Recommended Next Steps for Government Pilot

1. **Security hardening**: Move role assignment to Cloud Functions exclusively; add rate limiting.
2. **Aadhaar-compliant alternative verification**: Integrate DigiLocker API for document verification.
3. **Native map integration**: Add react-native-maps for Android + Leaflet for web with OpenStreetMap tiles.
4. **FCM push notifications**: Configure Firebase Cloud Messaging for real-time SOS alerts.
5. **Background location**: Implement using expo-task-manager for verified duty shifts only.
6. **Audit log dashboard**: Build a full audit log viewer for accountability.
7. **Report generation**: Add PDF certificate and shift report generation.
8. **Offline first**: Migrate to Firestore offline persistence for better offline support.
9. **Penetration testing**: Commission a security audit before any pilot deployment.
10. **Privacy compliance**: Review against India's DPDP Act 2023 requirements.
11. **Accessibility**: Add screen reader support (ARIA labels, accessibility roles).
12. **Load testing**: Test with 10,000+ concurrent volunteers for Kumbh Mela scale.

---

## Project Structure

```
KumbhSevak/
├── app/
│   ├── _layout.tsx              # Root layout with auth guard
│   ├── (auth)/                  # Login, register, forgot password
│   ├── (volunteer)/             # Volunteer app (6 tabs + SOS + map)
│   ├── (leader)/                # Group leader portal (5 tabs)
│   └── (zonal)/                 # Zonal command center (5 tabs + simulation + L&F)
├── components/ui/               # Reusable UI kit (Button, Card, Input, etc.)
├── constants/
│   ├── Colors.ts                # Design system tokens
│   ├── Config.ts                # App config, zones, shifts, roles
│   └── DemoData.ts              # Demo volunteers, incidents, leaderboard
├── hooks/                       # useAuth, useNotifications, useOnlineStatus
├── lib/
│   ├── firebase/                # config, auth service, Firestore DAL
│   ├── allocation/              # Volunteer allocation engine (Haversine + scoring)
│   ├── translation/             # Multilingual service
│   └── offline/                 # AsyncStorage queue and cache
├── types/index.ts               # All TypeScript interfaces
├── scripts/seed.ts              # Firebase demo data seeder
├── firestore.rules              # Firestore security rules
└── .env.example                 # Environment variable template
```

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native + Expo (SDK 58) |
| Routing | Expo Router v5 |
| Language | TypeScript (strict) |
| Auth | Firebase Authentication |
| Database | Cloud Firestore |
| Storage | Firebase Storage |
| Location | expo-location |
| Camera | expo-camera |
| QR | react-qr-code |
| Charts | Recharts (web) + native bars (mobile) |
| Offline | AsyncStorage |
| Translation | Static dictionary + configurable API provider |
| Maps | Native visualization (full map requires react-native-maps) |

---

*KumbhSevak v1.0 · Prototype · Nashik Kumbh Mela 2027 · Not for official deployment*
