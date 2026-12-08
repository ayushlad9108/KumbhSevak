/**
 * KumbhSevak — Volunteer Registration Screen
 * Full registration with document upload, selfie, identity verification.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { registerUser } from '../../lib/firebase/auth';
import { submitApplication } from '../../lib/firebase/firestore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { SKILLS, ZONES, SHIFTS, LANGUAGES } from '../../constants/Config';
import type { ShiftId } from '../../types';

const STEPS = ['Personal', 'Contact', 'Skills', 'Documents', 'Review'];

export default function RegisterScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  // Form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [address, setAddress] = useState('');
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('en');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [emergencyRelation, setEmergencyRelation] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [qualifications, setQualifications] = useState('');
  const [preferredZones, setPreferredZones] = useState<string[]>([]);
  const [preferredShifts, setPreferredShifts] = useState<ShiftId[]>([]);
  const [idDocType, setIdDocType] = useState('');
  const [idDocURI, setIdDocURI] = useState('');
  const [selfieURI, setSelfieURI] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function toggleItem<T extends string>(list: T[], item: T, setList: (v: T[]) => void) {
    setList(list.includes(item) ? list.filter(i => i !== item) : [...list, item]);
  }

  async function pickDocument() {
    const result = await DocumentPicker.getDocumentAsync({ type: ['image/*', 'application/pdf'] });
    if (!result.canceled && result.assets[0]) {
      setIdDocURI(result.assets[0].uri);
    }
  }

  async function takeSelfie() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Required', 'Camera permission is needed for selfie capture.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setSelfieURI(result.assets[0].uri);
    }
  }

  async function pickFromGallery() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Required', 'Photo library permission is needed.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setSelfieURI(result.assets[0].uri);
    }
  }

  function validateStep(): boolean {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!fullName.trim()) e.fullName = 'Full name is required';
      if (!email.trim()) e.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email';
      if (!password || password.length < 6) e.password = 'Password must be at least 6 characters';
      const ageNum = parseInt(age);
      if (!age || isNaN(ageNum) || ageNum < 18 || ageNum > 70) e.age = 'Must be between 18 and 70 years old';
    }
    if (step === 1) {
      if (!phone.trim() || phone.length < 10) e.phone = 'Enter a valid 10-digit mobile number';
      if (!address.trim()) e.address = 'Address is required';
      if (!emergencyName.trim()) e.emergencyName = 'Emergency contact name is required';
      if (!emergencyPhone.trim() || emergencyPhone.length < 10) e.emergencyPhone = 'Enter a valid emergency contact number';
      if (!emergencyRelation.trim()) e.emergencyRelation = 'Relation is required';
    }
    if (step === 2) {
      if (selectedSkills.length === 0) e.skills = 'Please select at least one skill';
      if (preferredZones.length === 0) e.zones = 'Please select at least one preferred zone';
      if (preferredShifts.length === 0) e.shifts = 'Please select at least one preferred shift';
    }
    if (step === 3) {
      if (!idDocType) e.idDocType = 'Please select an identity document type';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validateStep()) return;
    setLoading(true);
    try {
      const { uid } = await registerUser({
        email: email.trim().toLowerCase(),
        password,
        fullName: fullName.trim(),
        phone: phone.trim(),
        language,
      });

      await submitApplication({
        uid,
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        emergencyContact: { name: emergencyName, phone: emergencyPhone, relation: emergencyRelation },
        address: address.trim(),
        age: parseInt(age),
        language,
        skills: selectedSkills,
        qualifications: qualifications.trim(),
        preferredZones,
        preferredShifts,
        idDocumentURL: idDocURI || '',
        idDocumentType: idDocType,
        selfieURL: selfieURI || '',
        verificationStatus: 'pending',
        submittedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      Alert.alert(
        'Registration Submitted',
        'Your application has been submitted successfully. You will be notified once your identity is verified.',
        [{ text: 'Continue', onPress: () => router.replace('/(volunteer)') }]
      );
    } catch (err: any) {
      const msg = err.code === 'auth/email-already-in-use'
        ? 'An account with this email already exists.'
        : 'Registration failed. Please check your connection and try again.';
      Alert.alert('Registration Failed', msg);
    } finally {
      setLoading(false);
    }
  }

  function renderStep() {
    switch (step) {
      case 0:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Personal Information</Text>
            <Input label="Full Name" value={fullName} onChangeText={setFullName} placeholder="As per your identity document" error={errors.fullName} required />
            <Input label="Email Address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="email@example.com" error={errors.email} required />
            <Input label="Create Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Minimum 6 characters" error={errors.password} required />
            <Input label="Age" value={age} onChangeText={setAge} keyboardType="numeric" placeholder="Must be 18–70" error={errors.age} required />

            <Text style={styles.fieldLabel}>Preferred Language *</Text>
            <View style={styles.chipRow}>
              {LANGUAGES.map(l => (
                <TouchableOpacity
                  key={l.code}
                  style={[styles.chip, language === l.code && styles.chipSelected]}
                  onPress={() => setLanguage(l.code as typeof language)}
                >
                  <Text style={[styles.chipText, language === l.code && styles.chipTextSelected]}>
                    {l.nativeLabel}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Contact & Emergency Details</Text>
            <Input label="Mobile Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="10-digit mobile number" error={errors.phone} required />
            <Input label="Address" value={address} onChangeText={setAddress} multiline numberOfLines={2} placeholder="Your current residential address" error={errors.address} required />
            <Text style={[styles.fieldLabel, { marginTop: Spacing.md }]}>Emergency Contact *</Text>
            <Input label="Contact Name" value={emergencyName} onChangeText={setEmergencyName} placeholder="Full name" error={errors.emergencyName} required />
            <Input label="Contact Number" value={emergencyPhone} onChangeText={setEmergencyPhone} keyboardType="phone-pad" placeholder="Mobile number" error={errors.emergencyPhone} required />
            <Input label="Relation" value={emergencyRelation} onChangeText={setEmergencyRelation} placeholder="e.g. Father, Spouse, Friend" error={errors.emergencyRelation} required />
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Skills & Preferences</Text>
            <Text style={styles.fieldLabel}>Skills & Qualifications *</Text>
            {errors.skills && <Text style={styles.fieldError}>{errors.skills}</Text>}
            <View style={styles.chipRow}>
              {SKILLS.map(s => (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, selectedSkills.includes(s) && styles.chipSelected]}
                  onPress={() => toggleItem(selectedSkills, s, setSelectedSkills)}
                >
                  <Text style={[styles.chipText, selectedSkills.includes(s) && styles.chipTextSelected]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Input label="Other Qualifications" value={qualifications} onChangeText={setQualifications} multiline numberOfLines={2} placeholder="Medical training, languages, etc." />

            <Text style={styles.fieldLabel}>Preferred Zones *</Text>
            {errors.zones && <Text style={styles.fieldError}>{errors.zones}</Text>}
            <View style={styles.chipRow}>
              {ZONES.map(z => (
                <TouchableOpacity
                  key={z.id}
                  style={[styles.chip, preferredZones.includes(z.id) && styles.chipSelected]}
                  onPress={() => toggleItem(preferredZones, z.id, setPreferredZones)}
                >
                  <Text style={[styles.chipText, preferredZones.includes(z.id) && styles.chipTextSelected]}>{z.name}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Preferred Shifts *</Text>
            {errors.shifts && <Text style={styles.fieldError}>{errors.shifts}</Text>}
            <View style={styles.chipRow}>
              {SHIFTS.map(s => (
                <TouchableOpacity
                  key={s.id}
                  style={[styles.chip, preferredShifts.includes(s.id as ShiftId) && styles.chipSelected]}
                  onPress={() => toggleItem<ShiftId>(preferredShifts, s.id as ShiftId, setPreferredShifts)}
                >
                  <Text style={[styles.chipText, preferredShifts.includes(s.id as ShiftId) && styles.chipTextSelected]}>{s.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Identity Documents</Text>
            <Text style={styles.stepNote}>
              Upload a government-issued identity document for manual verification. This prototype performs manual review only. Do not submit Aadhaar biometrics or sensitive financial documents.
            </Text>

            <Text style={styles.fieldLabel}>Document Type *</Text>
            {errors.idDocType && <Text style={styles.fieldError}>{errors.idDocType}</Text>}
            <View style={styles.chipRow}>
              {['Voter ID', 'Driving Licence', 'PAN Card', 'Passport', 'College ID', 'Other'].map(d => (
                <TouchableOpacity
                  key={d}
                  style={[styles.chip, idDocType === d && styles.chipSelected]}
                  onPress={() => setIdDocType(d)}
                >
                  <Text style={[styles.chipText, idDocType === d && styles.chipTextSelected]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.uploadBox} onPress={pickDocument}>
              <Text style={styles.uploadIcon}>{idDocURI ? '✅' : '📄'}</Text>
              <Text style={styles.uploadText}>{idDocURI ? 'Document selected — tap to change' : 'Tap to upload identity document'}</Text>
              <Text style={styles.uploadSubtext}>Accepted: image or PDF</Text>
            </TouchableOpacity>

            <Text style={styles.fieldLabel}>Live Selfie</Text>
            <Text style={styles.stepNote}>Capture a clear selfie for identity verification.</Text>

            <View style={styles.selfieRow}>
              <TouchableOpacity style={[styles.selfieBtn, styles.selfieBtnPrimary]} onPress={takeSelfie}>
                <Text style={styles.selfieIcon}>📷</Text>
                <Text style={styles.selfieBtnText}>Take Selfie</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.selfieBtn, styles.selfieBtnSecondary]} onPress={pickFromGallery}>
                <Text style={styles.selfieIcon}>🖼️</Text>
                <Text style={styles.selfieBtnText}>From Gallery</Text>
              </TouchableOpacity>
            </View>
            {selfieURI ? (
              <View style={styles.selfieStatus}>
                <Text style={{ color: Colors.success }}>✓ Selfie captured</Text>
              </View>
            ) : null}
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Review & Submit</Text>
            <Card style={styles.reviewCard}>
              <ReviewRow label="Full Name" value={fullName} />
              <ReviewRow label="Email" value={email} />
              <ReviewRow label="Phone" value={phone} />
              <ReviewRow label="Age" value={age} />
              <ReviewRow label="Language" value={language.toUpperCase()} />
              <ReviewRow label="Skills" value={selectedSkills.join(', ') || 'None selected'} />
              <ReviewRow label="Preferred Zones" value={preferredZones.join(', ') || 'None'} />
              <ReviewRow label="Preferred Shifts" value={preferredShifts.join(', ') || 'None'} />
              <ReviewRow label="Emergency Contact" value={`${emergencyName} (${emergencyRelation})`} />
              <ReviewRow label="Document Type" value={idDocType || 'Not selected'} />
              <ReviewRow label="Document" value={idDocURI ? 'Uploaded ✓' : 'Not uploaded'} />
              <ReviewRow label="Selfie" value={selfieURI ? 'Captured ✓' : 'Not captured'} />
            </Card>
            <View style={styles.consentBox}>
              <Text style={styles.consentText}>
                By submitting, I confirm that the information provided is accurate. I consent to my location being shared with authorized leaders only while I am on duty. I understand this is a volunteer coordination system for Nashik Kumbh Mela 2027.
              </Text>
            </View>
          </View>
        );
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        {/* Header */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => step > 0 ? setStep(s => s - 1) : router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.topTitle}>Volunteer Registration</Text>
          <Text style={styles.stepCounter}>{step + 1}/{STEPS.length}</Text>
        </View>

        {/* Progress */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((step + 1) / STEPS.length) * 100}%` }]} />
        </View>

        {/* Step Labels */}
        <View style={styles.stepLabels}>
          {STEPS.map((s, i) => (
            <Text key={s} style={[styles.stepLabel, i === step && styles.stepLabelActive, i < step && styles.stepLabelDone]}>
              {i < step ? '✓' : s}
            </Text>
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {renderStep()}

          <View style={styles.navButtons}>
            {step < STEPS.length - 1 ? (
              <Button label="Continue →" onPress={() => { if (validateStep()) setStep(s => s + 1); }} fullWidth size="lg" />
            ) : (
              <Button label="Submit Application" onPress={handleSubmit} loading={loading} fullWidth size="lg" variant="success" />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={reviewStyles.row}>
      <Text style={reviewStyles.label}>{label}</Text>
      <Text style={reviewStyles.value}>{value}</Text>
    </View>
  );
}

const reviewStyles = StyleSheet.create({
  row: { flexDirection: 'row', paddingVertical: Spacing.xs, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: Spacing.md },
  label: { width: 130, fontSize: Typography.fontSizeSM, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  value: { flex: 1, fontSize: Typography.fontSizeSM, color: Colors.textPrimary },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { padding: Spacing.xs },
  backBtnText: { color: Colors.primary, fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium },
  topTitle: { flex: 1, textAlign: 'center', fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  stepCounter: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  progressBar: { height: 3, backgroundColor: Colors.border },
  progressFill: { height: 3, backgroundColor: Colors.primary },
  stepLabels: { flexDirection: 'row', paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, backgroundColor: Colors.surfaceAlt },
  stepLabel: { flex: 1, textAlign: 'center', fontSize: 10, color: Colors.textMuted },
  stepLabelActive: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  stepLabelDone: { color: Colors.success },
  scroll: { flexGrow: 1, padding: Spacing.xl },
  stepContent: { gap: Spacing.md },
  stepTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  stepNote: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, lineHeight: 20 },
  fieldLabel: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary },
  fieldError: { fontSize: Typography.fontSizeXS, color: Colors.error },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: { paddingVertical: 6, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface },
  chipSelected: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  chipText: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  chipTextSelected: { color: Colors.primary, fontWeight: Typography.fontWeightSemibold },
  uploadBox: { borderWidth: 2, borderStyle: 'dashed', borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.xl, alignItems: 'center', gap: Spacing.sm },
  uploadIcon: { fontSize: 32 },
  uploadText: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, textAlign: 'center', fontWeight: Typography.fontWeightMedium },
  uploadSubtext: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  selfieRow: { flexDirection: 'row', gap: Spacing.md },
  selfieBtn: { flex: 1, alignItems: 'center', paddingVertical: Spacing.lg, borderRadius: BorderRadius.md, gap: Spacing.sm },
  selfieBtnPrimary: { backgroundColor: '#FBE9E0' },
  selfieBtnSecondary: { backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.border },
  selfieIcon: { fontSize: 28 },
  selfieBtnText: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary },
  selfieStatus: { alignItems: 'center' },
  reviewCard: { marginBottom: Spacing.md },
  consentBox: { backgroundColor: Colors.infoLight, borderRadius: BorderRadius.md, padding: Spacing.md },
  consentText: { fontSize: Typography.fontSizeXS, color: Colors.info, lineHeight: 18 },
  navButtons: { marginTop: Spacing['2xl'], marginBottom: Spacing.xl },
});
