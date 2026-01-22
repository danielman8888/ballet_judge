/**
 * Technical Element Analysis Module
 * Analyzes ballet technique from pose keypoints
 * Requirements: 2.1, 2.2, 2.3 - Analyze technical elements with timestamps
 */

import { BodyKeypoints, Point, TechnicalObservation } from '../services/videoAnalysisService';

/**
 * Calculate angle between three points
 * Used for analyzing joint angles
 */
function calculateAngle(p1: Point, p2: Point, p3: Point): number {
  const radians = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
  let angle = Math.abs(radians * 180 / Math.PI);
  
  if (angle > 180) {
    angle = 360 - angle;
  }
  
  return angle;
}

/**
 * Calculate distance between two points
 */
function calculateDistance(p1: Point, p2: Point): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

/**
 * Analyze posture from spine and shoulder keypoints
 * Requirements: 2.1 - Analyze posture from spine and shoulder keypoints
 */
export function analyzePosture(keypoints: BodyKeypoints): number {
  try {
    // Check shoulder alignment (should be level)
    const shoulderDiff = Math.abs(keypoints.shoulders[0].y - keypoints.shoulders[1].y);
    const shoulderDistance = calculateDistance(keypoints.shoulders[0], keypoints.shoulders[1]);
    const shoulderLevelScore = Math.max(0, 10 - (shoulderDiff / shoulderDistance) * 50);

    // Check head position (should be above shoulders, centered)
    const shoulderMidX = (keypoints.shoulders[0].x + keypoints.shoulders[1].x) / 2;
    const headCenterScore = Math.max(0, 10 - Math.abs(keypoints.head.x - shoulderMidX) / 10);

    // Check spine alignment (shoulders to hips should be relatively vertical)
    const hipMidX = (keypoints.hips[0].x + keypoints.hips[1].x) / 2;
    const spineAlignment = Math.abs(shoulderMidX - hipMidX);
    const spineScore = Math.max(0, 10 - spineAlignment / 10);

    // Average the scores
    const postureScore = (shoulderLevelScore + headCenterScore + spineScore) / 3;
    
    return Math.min(10, Math.max(0, postureScore));
  } catch (error) {
    console.error('Error analyzing posture:', error);
    return 5; // Neutral score on error
  }
}

/**
 * Analyze alignment from vertical body segments
 * Requirements: 2.1 - Analyze alignment from vertical body segments
 */
export function analyzeAlignment(keypoints: BodyKeypoints): number {
  try {
    // Check vertical alignment of body segments
    const shoulderMidX = (keypoints.shoulders[0].x + keypoints.shoulders[1].x) / 2;
    const hipMidX = (keypoints.hips[0].x + keypoints.hips[1].x) / 2;
    const kneeMidX = (keypoints.knees[0].x + keypoints.knees[1].x) / 2;
    const ankleMidX = (keypoints.ankles[0].x + keypoints.ankles[1].x) / 2;

    // Calculate deviations from vertical line
    const shoulderHipDiff = Math.abs(shoulderMidX - hipMidX);
    const hipKneeDiff = Math.abs(hipMidX - kneeMidX);
    const kneeAnkleDiff = Math.abs(kneeMidX - ankleMidX);

    // Score based on how vertical the alignment is
    const avgDeviation = (shoulderHipDiff + hipKneeDiff + kneeAnkleDiff) / 3;
    const alignmentScore = Math.max(0, 10 - avgDeviation / 5);

    return Math.min(10, Math.max(0, alignmentScore));
  } catch (error) {
    console.error('Error analyzing alignment:', error);
    return 5; // Neutral score on error
  }
}

/**
 * Analyze turnout from hip/knee/ankle angles
 * Requirements: 2.1 - Analyze turnout from hip/knee/ankle angles
 */
export function analyzeTurnout(keypoints: BodyKeypoints): number {
  try {
    // Analyze left leg turnout
    const leftHipKneeAnkle = calculateAngle(
      keypoints.hips[0],
      keypoints.knees[0],
      keypoints.ankles[0]
    );

    // Analyze right leg turnout
    const rightHipKneeAnkle = calculateAngle(
      keypoints.hips[1],
      keypoints.knees[1],
      keypoints.ankles[1]
    );

    // Check knee alignment (should track over toes)
    const leftKneeAlignment = Math.abs(keypoints.knees[0].x - keypoints.ankles[0].x);
    const rightKneeAlignment = Math.abs(keypoints.knees[1].x - keypoints.ankles[1].x);

    // Score based on proper turnout angles (ideally 160-180 degrees)
    const leftScore = Math.max(0, 10 - Math.abs(170 - leftHipKneeAnkle) / 5);
    const rightScore = Math.max(0, 10 - Math.abs(170 - rightHipKneeAnkle) / 5);
    const alignmentScore = Math.max(0, 10 - (leftKneeAlignment + rightKneeAlignment) / 10);

    const turnoutScore = (leftScore + rightScore + alignmentScore) / 3;

    return Math.min(10, Math.max(0, turnoutScore));
  } catch (error) {
    console.error('Error analyzing turnout:', error);
    return 5; // Neutral score on error
  }
}

/**
 * Analyze extension from leg angles
 * Requirements: 2.1 - Analyze extension from leg angles
 */
export function analyzeExtension(keypoints: BodyKeypoints): number {
  try {
    // Calculate leg extension angles
    const leftLegAngle = calculateAngle(
      keypoints.hips[0],
      keypoints.knees[0],
      keypoints.ankles[0]
    );

    const rightLegAngle = calculateAngle(
      keypoints.hips[1],
      keypoints.knees[1],
      keypoints.ankles[1]
    );

    // Calculate arm extension
    const leftArmExtension = calculateDistance(keypoints.shoulders[0], keypoints.arms[2]); // shoulder to wrist
    const rightArmExtension = calculateDistance(keypoints.shoulders[1], keypoints.arms[3]);

    // Score based on full extension (closer to 180 degrees is better)
    const leftLegScore = Math.max(0, (leftLegAngle / 180) * 10);
    const rightLegScore = Math.max(0, (rightLegAngle / 180) * 10);
    
    // Normalize arm extension (higher distance = better extension)
    const avgArmExtension = (leftArmExtension + rightArmExtension) / 2;
    const armScore = Math.min(10, avgArmExtension / 20);

    const extensionScore = (leftLegScore + rightLegScore + armScore) / 3;

    return Math.min(10, Math.max(0, extensionScore));
  } catch (error) {
    console.error('Error analyzing extension:', error);
    return 5; // Neutral score on error
  }
}

/**
 * Analyze all technical elements for a single frame
 * Requirements: 2.1, 2.2, 2.3 - Generate quality scores with timestamps
 */
export function analyzeTechnicalElements(
  keypoints: BodyKeypoints,
  timestamp: number,
  _frameIndex: number
): TechnicalObservation[] {
  const observations: TechnicalObservation[] = [];

  // Analyze posture
  const postureScore = analyzePosture(keypoints);
  observations.push({
    timestamp,
    element: 'posture',
    quality: postureScore,
    notes: `Posture score: ${postureScore.toFixed(1)}/10`,
    keypoints
  });

  // Analyze alignment
  const alignmentScore = analyzeAlignment(keypoints);
  observations.push({
    timestamp,
    element: 'alignment',
    quality: alignmentScore,
    notes: `Alignment score: ${alignmentScore.toFixed(1)}/10`,
    keypoints
  });

  // Analyze turnout
  const turnoutScore = analyzeTurnout(keypoints);
  observations.push({
    timestamp,
    element: 'turnout',
    quality: turnoutScore,
    notes: `Turnout score: ${turnoutScore.toFixed(1)}/10`,
    keypoints
  });

  // Analyze extension
  const extensionScore = analyzeExtension(keypoints);
  observations.push({
    timestamp,
    element: 'extension',
    quality: extensionScore,
    notes: `Extension score: ${extensionScore.toFixed(1)}/10`,
    keypoints
  });

  return observations;
}

/**
 * Aggregate observations across all frames
 * Calculate average scores for each technical element
 */
export function aggregateObservations(
  observations: TechnicalObservation[]
): Map<string, number> {
  const elementScores = new Map<string, number[]>();

  // Group observations by element
  for (const obs of observations) {
    if (!elementScores.has(obs.element)) {
      elementScores.set(obs.element, []);
    }
    elementScores.get(obs.element)!.push(obs.quality);
  }

  // Calculate averages
  const averages = new Map<string, number>();
  for (const [element, scores] of elementScores.entries()) {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    averages.set(element, Math.round(avg * 10) / 10);
  }

  return averages;
}

export default {
  analyzePosture,
  analyzeAlignment,
  analyzeTurnout,
  analyzeExtension,
  analyzeTechnicalElements,
  aggregateObservations
};
