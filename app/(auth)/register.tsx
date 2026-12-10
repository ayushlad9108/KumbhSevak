/**
 * KumbhSevak — Volunteer Registration
 * Step 4: Aadhaar/Photo ID upload + Live selfie + Face matching
 */

import React, { useState, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Alert, Platform, KeyboardAvoidingView, ActivityIndicator, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { registerUser } from '../../lib/firebase/auth';
import { submitApplication } from '../../lib/firebase/firestore';
import { performFaceMatch, validateSelfieQuality } from '../../lib/verification/faceMatch';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { SKILLS, ZONES, SHIFTS, LANGUAGES } from '../../constants/Config';
import type { ShiftId } from '../../types';

const STEPS = ['Personal', 'Contact', 'Skills', 'Identity', 'Selfie', 'Review'];

type MatchStatus = 'idle' | 'running' | 'verified' | 'low_confidence' | 'mismatch' | 'error';

export default function RegisterScreen() {
  const router = useRouter();
  const cameraRef = useRef<any>(null);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  // Personal
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('en');

  // Contact
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [emergencyRelation, setEmergencyRelation] = useState('');

  // Skills
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [qualifications, setQualifications] = useState('');
  const [preferredZones, setPreferredZones] = useState<string[]>([]);
  const [preferredShifts, setPreferredShifts] = useState<ShiftId[]>([]);

  // Identity verification
  const [idDocType, setIdDocType] = useState('');
  const [idDocURI, setIdDocURI] = useState('');
  const [idDocName, setIdDocName] = useState('');

  // Selfie + face match
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [selfieURI, setSelfieURI] = useState('');
  const [matchStatus, setMatchStatus] = useState<MatchStatus>('idle');
  const [matchConfidence, setMatchConfidence] = useState(0);
  const [matchMessage, setMatchMessage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  function toggleItem<T extends string>(list: T[], item: T, setList: (v: T[]) => void) {
    setList(list.includes(item) ? list.filter(i => i !== item) : [...list, item]);
  }

  async function pickDocument() {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['image/*', 'application/pdf'] });
      if (!result.canceled && result.assets[0]) {
        setIdDocURI(result.assets[0].uri);
        setIdDocName(result.assets[0].name);
        setSelfieURI('');
        setMatchStatus('idle');
      }
    } catch {
      Alert.alert('Error', 'Failed to pick document.');
    }
  }

  async function pickIdFromGallery() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Permission Required', 'Photo library access is needed.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]) {
      setIdDocURI(result.assets[0].uri);
      setIdDocName('Selected photo');
      setSelfieURI('');
      setMatchStatus('idle');
    }
  }

  async function takeLiveSelfie() {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) { Alert.alert('Permission Required', 'Camera access is needed for live selfie.'); return; }
    }
    setCameraOpen(true);
  }

  async function capturePhoto() {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.85, base64: false });
      setCameraOpen(false);
      setSelfieURI(photo.uri);
      setMatchStatus('idle');

      // Auto-run face match if document is already uploaded
      if (idDocURI) {
        await runFaceMatch(idDocURI, photo.uri);
      }
    } catch {
      Alert.alert('Error', 'Failed to capture photo.');
    }
  }

  async function runFaceMatch(docUri: string, selfieUri: string) {
    if (!docUri || !selfieUri) return;

    setMatchStatus('running');
    setMatchMessage('Analysing facial features...');

    try {
      // Validate selfie quality first
      const quality = await validateSelfieQuality(selfieUri);
      if (!quality.valid) {
        setMatchStatus('error');
        setMatchMessage(quality.message);
        return;
      }

      const result = await performFaceMatch(docUri, selfieUri);
      setMatchStatus(result.status === 'verified' ? 'verified' : result.status === 'low_confidence' ? 'low_confidence' : result.status === 'mismatch' ? 'mismatch' : 'error');
      setMatchConfidence(result.confidence);
      setMatchMessage(result.message);
    } catch {
      setMatchStatus('error');
      setMatchMessage('Face matching failed. The image will be reviewed manually.');
    }
  }

  function validateStep(): boolean {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!fullName.trim()) e.fullName = 'Full name is required';
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email';
      if (!password || password.length < 6) e.password = 'Password must be at least 6 characters';
      const ageNum = parseInt(age);
      if (!age || isNaN(ageNum) || ageNum < 18 || ageNum > 70) e.age = 'Must be 18–70 years old';
    }
    if (step === 1) {
      if (!phone.trim() || phone.length < 10) e.phone = 'Enter a valid 10-digit number';
      if (!address.trim()) e.address = 'Address is required';
      if (!emergencyName.trim()) e.emergencyName = 'Emergency contact name required';
      if (!emergencyPhone.trim() || emergencyPhone.length < 10) e.emergencyPhone = 'Enter valid emergency number';
      if (!emergencyRelation.trim()) e.emergencyRelation = 'Relation is required';
    }
    if (step === 2) {
      if (selectedSkills.length === 0) e.skills = 'Select at least one skill';
      if (preferredZones.length === 0) e.zones = 'Select at least one zone';
      if (preferredShifts.length === 0) e.shifts = 'Select at least one shift';
    }
    if (step === 3) {
      if (!idDocType) e.idDocType = 'Select identity document type';
      if (!idDocURI) e.idDoc = 'Upload your identity document';
    }
    if (step === 4) {
      if (!selfieURI) e.selfie = 'Live selfie is required';
      if (matchStatus === 'mismatch') e.selfie = 'Face mismatch. Please retake selfie in good lighting.';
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

      // Determine verification status based on face match
      const verificationStatus = matchStatus === 'verified' ? 'pending' : // Still needs manual review
        matchStatus === 'low_confidence' ? 'pending' :
        'pending'; // All go to pending — officer makes final call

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
        idDocumentURL: idDocURI,
        idDocumentType: idDocType,
        selfieURL: selfieURI,
        verificationStatus,
        submittedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      // Web-compatible success notification
      if (typeof window !== 'undefined') {
        window.alert('✅ Registration Submitted!\n\nYour application has been submitted. A verification officer will review your documents.\n\nYou will be notified once verified.');
        router.replace('/(volunteer)');
      } else {
        Alert.alert(
          '✅ Registration Submitted',
          'Your application has been submitted. A verification officer will review your documents and confirm your identity.',
          [{ text: 'Continue', onPress: () => router.replace('/(volunteer)') }]
        );
      }
    } catch (err: any) {
      const msg = err.code === 'auth/email-already-in-use'
        ? 'An account with this email already exists.'
        : `Registration failed: ${err.message ?? 'Please try again.'}`;
      if (typeof window !== 'undefined') {
        window.alert(msg);
      } else {
        Alert.alert('Registration Failed', msg);
      }
    } finally {
      setLoading(false);
    }
  }

  // Camera capture UI
  if (cameraOpen) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.cameraContainer}>
          <CameraView ref={cameraRef} style={styles.camera} facing="front">
            {/* Face guide overlay */}
            <View style={styles.cameraOverlay}>
              <Text style={styles.cameraTitle}>Live Selfie Capture</Text>
              <Text style={styles.cameraInstructions}>Position your face within the oval. Ensure good lighting.</Text>
              <View style={styles.faceOval} />
              <Text style={styles.cameraHint}>Look straight at the camera · Remove glasses if possible</Text>
              <TouchableOpacity style={styles.captureBtn} onPress={capturePhoto}>
                <View style={styles.captureBtnInner} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelCameraBtn} onPress={() => setCameraOpen(false)}>
                <Text style={styles.cancelCameraText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </CameraView>
        </View>
      </SafeAreaView>
    );
  }

  const renderStep = () => {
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
                <TouchableOpacity key={l.code} style={[styles.chip, language === l.code && styles.chipSelected]} onPress={() => setLanguage(l.code as typeof language)}>
                  <Text style={[styles.chipText, language === l.code && styles.chipTextSelected]}>{l.nativeLabel}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Contact & Emergency Details</Text>
            <Input label="Mobile Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="10-digit number" error={errors.phone} required />
            <Input label="Address" value={address} onChangeText={setAddress} multiline numberOfLines={2} placeholder="Residential address" error={errors.address} required />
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
            <Text style={styles.fieldLabel}>Skills *</Text>
            {errors.skills && <Text style={styles.fieldError}>{errors.skills}</Text>}
            <View style={styles.chipRow}>
              {SKILLS.map(s => (
                <TouchableOpacity key={s} style={[styles.chip, selectedSkills.includes(s) && styles.chipSelected]} onPress={() => toggleItem(selectedSkills, s, setSelectedSkills)}>
                  <Text style={[styles.chipText, selectedSkills.includes(s) && styles.chipTextSelected]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Input label="Other Qualifications" value={qualifications} onChangeText={setQualifications} multiline numberOfLines={2} placeholder="Medical training, languages, etc." containerStyle={{ marginTop: Spacing.md }} />
            <Text style={[styles.fieldLabel, { marginTop: Spacing.md }]}>Preferred Zones *</Text>
            {errors.zones && <Text style={styles.fieldError}>{errors.zones}</Text>}
            <View style={styles.chipRow}>
              {ZONES.map(z => (
                <TouchableOpacity key={z.id} style={[styles.chip, preferredZones.includes(z.id) && styles.chipSelected]} onPress={() => toggleItem(preferredZones, z.id, setPreferredZones)}>
                  <Text style={[styles.chipText, preferredZones.includes(z.id) && styles.chipTextSelected]}>{z.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[styles.fieldLabel, { marginTop: Spacing.md }]}>Preferred Shifts *</Text>
            {errors.shifts && <Text style={styles.fieldError}>{errors.shifts}</Text>}
            <View style={styles.chipRow}>
              {SHIFTS.map(s => (
                <TouchableOpacity key={s.id} style={[styles.chip, preferredShifts.includes(s.id as ShiftId) && styles.chipSelected]} onPress={() => toggleItem<ShiftId>(preferredShifts, s.id as ShiftId, setPreferredShifts)}>
                  <Text style={[styles.chipText, preferredShifts.includes(s.id as ShiftId) && styles.chipTextSelected]}>{s.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Identity Document</Text>

            <View style={styles.privacyBox}>
              <Text style={styles.privacyTitle}>🔒 Privacy Notice</Text>
              <Text style={styles.privacyText}>
                Your identity document is used solely for volunteer verification. It is stored securely and accessible only to authorized verification officers. Aadhaar biometric data is NOT collected. Only a photograph is used for face comparison.
              </Text>
            </View>

            <Text style={styles.fieldLabel}>Document Type *</Text>
            {errors.idDocType && <Text style={styles.fieldError}>{errors.idDocType}</Text>}
            <View style={styles.chipRow}>
              {['Aadhaar Card', 'Voter ID', 'Driving Licence', 'PAN Card', 'Passport', 'College ID'].map(d => (
                <TouchableOpacity key={d} style={[styles.chip, idDocType === d && styles.chipSelected]} onPress={() => setIdDocType(d)}>
                  <Text style={[styles.chipText, idDocType === d && styles.chipTextSelected]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {idDocType === 'Aadhaar Card' && (
              <View style={styles.aadhaarNote}>
                <Text style={styles.aadhaarNoteText}>
                  ℹ️ Only upload a photo of your Aadhaar card. We do NOT perform Aadhaar biometric authentication or access UIDAI systems. The card photo is used only for facial comparison.
                </Text>
              </View>
            )}

            <Text style={[styles.fieldLabel, { marginTop: Spacing.lg }]}>Upload Document Photo *</Text>
            {errors.idDoc && <Text style={styles.fieldError}>{errors.idDoc}</Text>}

            {idDocURI ? (
              <View style={styles.docPreview}>
                <Image source={{ uri: idDocURI }} style={styles.docImage} resizeMode="contain" />
                <View style={styles.docPreviewInfo}>
                  <Text style={styles.docPreviewName}>✅ Document uploaded</Text>
                  <Text style={styles.docPreviewSub}>{idDocName}</Text>
                </View>
                <TouchableOpacity style={styles.docChangeBtn} onPress={pickDocument}>
                  <Text style={styles.docChangeBtnText}>Change</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.uploadOptions}>
                <TouchableOpacity style={styles.uploadBtn} onPress={pickDocument}>
                  <Text style={styles.uploadIcon}>📁</Text>
                  <Text style={styles.uploadBtnText}>Browse Files</Text>
                  <Text style={styles.uploadBtnSub}>PDF or Image</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.uploadBtn} onPress={pickIdFromGallery}>
                  <Text style={styles.uploadIcon}>🖼️</Text>
                  <Text style={styles.uploadBtnText}>From Gallery</Text>
                  <Text style={styles.uploadBtnSub}>Image only</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Live Selfie & Face Verification</Text>

            <View style={styles.faceMatchInfo}>
              <Text style={styles.faceMatchInfoTitle}>📸 How Face Verification Works</Text>
              <Text style={styles.faceMatchInfoText}>
                1. Take a live selfie using your front camera{'\n'}
                2. Your face is compared with your identity document photo{'\n'}
                3. A similarity score is generated{'\n'}
                4. A verification officer makes the final approval decision{'\n\n'}
                ⚠️ This is an AI-assisted check, NOT official Aadhaar authentication.
              </Text>
            </View>

            {!idDocURI && (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>⚠️ Please complete Step 4 (Identity Document) first.</Text>
              </View>
            )}

            {errors.selfie && <Text style={styles.fieldError}>{errors.selfie}</Text>}

            {/* Selfie capture */}
            {!selfieURI ? (
              <TouchableOpacity style={styles.selfieCaptureBig} onPress={takeLiveSelfie} disabled={!idDocURI}>
                <Text style={styles.selfieCaptureIcon}>📷</Text>
                <Text style={styles.selfieCaptureTxt}>Take Live Selfie</Text>
                <Text style={styles.selfieCaptureSub}>Front camera · Good lighting required</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.selfiePreviewContainer}>
                <Image source={{ uri: selfieURI }} style={styles.selfiePreview} />
                <TouchableOpacity style={styles.retakeBtn} onPress={() => { setSelfieURI(''); setMatchStatus('idle'); }}>
                  <Text style={styles.retakeBtnText}>↺ Retake</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Face match result */}
            {matchStatus !== 'idle' && (
              <View style={[styles.matchResult, matchStatus === 'verified' ? styles.matchVerified : matchStatus === 'low_confidence' ? styles.matchLow : matchStatus === 'running' ? styles.matchRunning : styles.matchFailed]}>
                {matchStatus === 'running' ? (
                  <View style={styles.matchRunningContent}>
                    <ActivityIndicator color={Colors.primary} />
                    <Text style={styles.matchRunningText}>Analysing facial features...</Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.matchIcon}>
                      {matchStatus === 'verified' ? '✅' : matchStatus === 'low_confidence' ? '⚠️' : '❌'}
                    </Text>
                    <View style={styles.matchContent}>
                      <Text style={styles.matchTitle}>
                        {matchStatus === 'verified' ? 'Face Match Confirmed' : matchStatus === 'low_confidence' ? 'Low Confidence — Manual Review' : 'Face Mismatch'}
                      </Text>
                      <Text style={styles.matchMessage}>{matchMessage}</Text>
                      {matchConfidence > 0 && (
                        <View style={styles.confidenceBar}>
                          <View style={[styles.confidenceFill, {
                            width: `${matchConfidence}%` as any,
                            backgroundColor: matchStatus === 'verified' ? Colors.success : matchStatus === 'low_confidence' ? Colors.warning : Colors.error,
                          }]} />
                          <Text style={styles.confidenceText}>{matchConfidence}% confidence</Text>
                        </View>
                      )}
                      <Text style={styles.matchSimNote}>⚠️ PROTOTYPE: Simulated result — not real biometric verification</Text>
                    </View>
                  </>
                )}
              </View>
            )}

            {/* Re-run match button */}
            {selfieURI && idDocURI && matchStatus !== 'running' && matchStatus !== 'verified' && (
              <Button label="🔄 Re-run Face Match" onPress={() => runFaceMatch(idDocURI, selfieURI)} variant="outline" fullWidth style={{ marginTop: Spacing.md }} />
            )}
          </View>
        );

      case 5:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Review & Submit</Text>
            <Card style={styles.reviewCard}>
              <ReviewRow label="Full Name" value={fullName} />
              <ReviewRow label="Email" value={email} />
              <ReviewRow label="Phone" value={phone} />
              <ReviewRow label="Age" value={age} />
              <ReviewRow label="Language" value={language.toUpperCase()} />
              <ReviewRow label="Skills" value={selectedSkills.slice(0, 3).join(', ')} />
              <ReviewRow label="Preferred Zones" value={preferredZones.join(', ')} />
              <ReviewRow label="Document Type" value={idDocType || 'Not selected'} />
              <ReviewRow label="Document" value={idDocURI ? '✅ Uploaded' : '❌ Missing'} />
              <ReviewRow label="Selfie" value={selfieURI ? '✅ Captured' : '❌ Missing'} />
              <ReviewRow label="Face Match" value={
                matchStatus === 'verified' ? `✅ Confirmed (${matchConfidence}%)` :
                matchStatus === 'low_confidence' ? `⚠️ Manual review (${matchConfidence}%)` :
                matchStatus === 'mismatch' ? '❌ Mismatch — retake selfie' :
                '📋 Pending verification'
              } />
            </Card>

            <View style={styles.consentBox}>
              <Text style={styles.consentText}>
                By submitting, I confirm that the information and identity document provided are genuine. I consent to facial comparison for identity verification purposes. I understand this is a volunteer coordination system and that my data will be handled according to applicable privacy laws.
              </Text>
            </View>

            {matchStatus === 'mismatch' && (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>⚠️ Face mismatch detected. You may still submit — a verification officer will review your documents manually. Consider retaking your selfie (Step 5).</Text>
              </View>
            )}
          </View>
        );
    }
  };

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
          <View style={{ height: 40 }} />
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
  row: { flexDirection: 'row', paddingVertical: Spacing.xs, borderBottomWidth: 1, borderBottomColor: Colors.border },
  label: { width: 120, fontSize: Typography.fontSizeSM, color: Colors.textMuted },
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
  stepLabel: { flex: 1, textAlign: 'center', fontSize: 9, color: Colors.textMuted },
  stepLabelActive: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  stepLabelDone: { color: Colors.success },
  scroll: { flexGrow: 1, padding: Spacing.xl },
  stepContent: { gap: Spacing.md },
  stepTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  fieldLabel: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary },
  fieldError: { fontSize: Typography.fontSizeXS, color: Colors.error },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: { paddingVertical: 6, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface },
  chipSelected: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  chipText: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  chipTextSelected: { color: Colors.primary, fontWeight: Typography.fontWeightSemibold },

  // Privacy
  privacyBox: { backgroundColor: Colors.infoLight, borderRadius: BorderRadius.md, padding: Spacing.md, gap: 4 },
  privacyTitle: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.info },
  privacyText: { fontSize: Typography.fontSizeXS, color: Colors.info, lineHeight: 18 },
  aadhaarNote: { backgroundColor: '#FFF8E1', borderRadius: BorderRadius.sm, padding: Spacing.sm },
  aadhaarNoteText: { fontSize: Typography.fontSizeXS, color: '#795548', lineHeight: 16 },

  // Document upload
  uploadOptions: { flexDirection: 'row', gap: Spacing.md },
  uploadBtn: { flex: 1, borderWidth: 2, borderStyle: 'dashed', borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.lg, alignItems: 'center', gap: Spacing.sm },
  uploadIcon: { fontSize: 28 },
  uploadBtnText: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary },
  uploadBtnSub: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  docPreview: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceAlt, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.md, borderWidth: 1, borderColor: Colors.success },
  docImage: { width: 60, height: 60, borderRadius: BorderRadius.sm },
  docPreviewInfo: { flex: 1, gap: 2 },
  docPreviewName: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.success },
  docPreviewSub: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  docChangeBtn: { padding: Spacing.sm },
  docChangeBtnText: { color: Colors.primary, fontSize: Typography.fontSizeSM },

  // Selfie
  faceMatchInfo: { backgroundColor: Colors.surfaceAlt, borderRadius: BorderRadius.md, padding: Spacing.md, gap: 4 },
  faceMatchInfoTitle: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  faceMatchInfoText: { fontSize: Typography.fontSizeXS, color: Colors.textSecondary, lineHeight: 18 },
  selfieCaptureBig: { backgroundColor: Colors.primary, borderRadius: BorderRadius.xl, padding: Spacing['2xl'], alignItems: 'center', gap: Spacing.sm },
  selfieCaptureIcon: { fontSize: 48 },
  selfieCaptureTxt: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  selfieCaptureSub: { fontSize: Typography.fontSizeSM, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  selfiePreviewContainer: { alignItems: 'center', gap: Spacing.md },
  selfiePreview: { width: 160, height: 160, borderRadius: 80, borderWidth: 4, borderColor: Colors.primary },
  retakeBtn: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.xl, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.primary },
  retakeBtnText: { color: Colors.primary, fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium },

  // Match result
  matchResult: { borderRadius: BorderRadius.lg, padding: Spacing.md, flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  matchVerified: { backgroundColor: Colors.successLight, borderWidth: 1, borderColor: Colors.success },
  matchLow: { backgroundColor: Colors.warningLight, borderWidth: 1, borderColor: Colors.warning },
  matchFailed: { backgroundColor: Colors.errorLight, borderWidth: 1, borderColor: Colors.error },
  matchRunning: { backgroundColor: Colors.infoLight, borderWidth: 1, borderColor: Colors.info },
  matchRunningContent: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  matchRunningText: { fontSize: Typography.fontSizeSM, color: Colors.info },
  matchIcon: { fontSize: 28 },
  matchContent: { flex: 1, gap: 4 },
  matchTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  matchMessage: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, lineHeight: 18 },
  confidenceBar: { height: 8, backgroundColor: Colors.border, borderRadius: 4, marginVertical: 4, overflow: 'hidden' },
  confidenceFill: { height: 8, borderRadius: 4 },
  confidenceText: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, marginTop: 2 },
  matchSimNote: { fontSize: 10, color: Colors.textMuted, fontStyle: 'italic', marginTop: 2 },

  // Camera
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  cameraOverlay: { flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: Spacing['2xl'], paddingTop: 60 },
  cameraTitle: { fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  cameraInstructions: { fontSize: Typography.fontSizeSM, color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  faceOval: { width: 220, height: 280, borderWidth: 3, borderColor: '#FFF', borderRadius: 110, opacity: 0.8 },
  cameraHint: { fontSize: Typography.fontSizeSM, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  captureBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFF' },
  captureBtnInner: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#FFF' },
  cancelCameraBtn: { paddingVertical: Spacing.sm },
  cancelCameraText: { color: 'rgba(255,255,255,0.7)', fontSize: Typography.fontSizeMD },

  // Misc
  warningBox: { backgroundColor: Colors.warningLight, borderRadius: BorderRadius.md, padding: Spacing.md },
  warningText: { fontSize: Typography.fontSizeSM, color: Colors.warning, lineHeight: 20 },
  reviewCard: { marginBottom: Spacing.md },
  consentBox: { backgroundColor: Colors.infoLight, borderRadius: BorderRadius.md, padding: Spacing.md },
  consentText: { fontSize: Typography.fontSizeXS, color: Colors.info, lineHeight: 18 },
  navButtons: { marginTop: Spacing['2xl'] },
});
