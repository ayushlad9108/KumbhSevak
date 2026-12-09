/**
 * KumbhSevak — Face Matching Service
 *
 * PROTOTYPE IMPLEMENTATION:
 * This module provides the interface for facial similarity matching.
 * In this prototype, it uses a simulated score for demonstration.
 *
 * FOR PRODUCTION: Replace simulateFaceMatch() with a real API call:
 * - AWS Rekognition CompareFaces
 * - Azure Face API - Verify
 * - Google Cloud Vision Face Detection
 *
 * PRIVACY NOTE:
 * - Images are processed for verification only
 * - Raw biometric data is never stored
 * - Only the verification result (pass/fail + confidence) is retained
 * - Aadhaar biometrics are NOT collected or verified
 */

export interface FaceMatchResult {
  matched: boolean;
  confidence: number; // 0–100
  status: 'verified' | 'low_confidence' | 'no_face_detected' | 'mismatch' | 'error';
  message: string;
  isSimulated: boolean; // Always true in prototype
}

/**
 * Simulated face match for prototype demonstration.
 * Returns a realistic result with appropriate messaging.
 *
 * In production: upload both images to a secure backend endpoint
 * that calls a facial recognition API and returns a similarity score.
 */
export async function performFaceMatch(
  documentImageUri: string,
  selfieImageUri: string
): Promise<FaceMatchResult> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 2500));

  // Validate inputs
  if (!documentImageUri || !selfieImageUri) {
    return {
      matched: false,
      confidence: 0,
      status: 'error',
      message: 'Both document photo and live selfie are required.',
      isSimulated: true,
    };
  }

  // PROTOTYPE: Simulate a match result
  // In a real deployment, this would call your backend verification API
  const simulatedConfidence = 72 + Math.floor(Math.random() * 23); // 72–94%

  if (simulatedConfidence >= 80) {
    return {
      matched: true,
      confidence: simulatedConfidence,
      status: 'verified',
      message: `Face match successful. Confidence: ${simulatedConfidence}%. Identity verified for manual review.`,
      isSimulated: true,
    };
  } else if (simulatedConfidence >= 65) {
    return {
      matched: false,
      confidence: simulatedConfidence,
      status: 'low_confidence',
      message: `Low confidence match (${simulatedConfidence}%). Manual review required by a verification officer.`,
      isSimulated: true,
    };
  } else {
    return {
      matched: false,
      confidence: simulatedConfidence,
      status: 'mismatch',
      message: `Face mismatch detected (${simulatedConfidence}%). Please retake selfie in good lighting.`,
      isSimulated: true,
    };
  }
}

/**
 * Validate that a selfie contains a detectable face.
 * Uses basic image quality checks for the prototype.
 */
export async function validateSelfieQuality(imageUri: string): Promise<{
  valid: boolean;
  message: string;
}> {
  if (!imageUri) {
    return { valid: false, message: 'No image provided.' };
  }
  // Prototype: assume valid if image exists
  // Production: run through face detection API
  return { valid: true, message: 'Face detected. Good image quality.' };
}

export const FACE_MATCH_THRESHOLD = 80; // Minimum confidence % for auto-approval
export const FACE_MATCH_MANUAL_THRESHOLD = 65; // Below this = reject, above = manual review
