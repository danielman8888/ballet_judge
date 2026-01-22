/**
 * Pose Detection Module
 * Detects body keypoints in video frames
 * Requirements: 2.1, 2.4 - Detect body keypoints, handle low quality
 */

import * as poseDetection from '@tensorflow-models/pose-detection';
import { createCanvas, loadImage } from 'canvas';
import { BodyKeypoints, Point } from '../services/videoAnalysisService';

export interface PoseDetectionResult {
  success: boolean;
  poses?: DetectedPose[];
  error?: string;
  lowQuality?: boolean;
}

export interface DetectedPose {
  keypoints: Keypoint[];
  score: number;
}

export interface Keypoint {
  name: string;
  x: number;
  y: number;
  score: number;
}

let detector: poseDetection.PoseDetector | null = null;

/**
 * Initialize pose detector
 * Uses MoveNet model for pose detection
 */
export async function initializePoseDetector(): Promise<void> {
  if (detector) {
    return; // Already initialized
  }

  try {
    const model = poseDetection.SupportedModels.MoveNet;
    detector = await poseDetection.createDetector(model, {
      modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING
    });
    console.log('Pose detector initialized');
  } catch (error) {
    console.error('Error initializing pose detector:', error);
    throw error;
  }
}

/**
 * Detect poses in a single frame
 * Requirements: 2.1 - Detect body keypoints in each frame
 * Requirements: 2.4 - Handle low quality video
 */
export async function detectPoseInFrame(
  framePath: string
): Promise<PoseDetectionResult> {
  try {
    if (!detector) {
      await initializePoseDetector();
    }

    // Load image
    const image = await loadImage(framePath);
    const canvas = createCanvas(image.width, image.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);

    // Detect poses
    const poses = await detector!.estimatePoses(canvas as any);

    // Check if detection quality is sufficient
    // Requirements: 2.4 - Handle cases where pose detection fails
    if (poses.length === 0) {
      return {
        success: false,
        lowQuality: true,
        error: 'No pose detected in frame'
      };
    }

    // Check confidence scores
    const mainPose = poses[0];
    const avgConfidence = mainPose.keypoints.reduce((sum, kp) => sum + (kp.score || 0), 0) / mainPose.keypoints.length;
    
    if (avgConfidence < 0.3) {
      return {
        success: false,
        lowQuality: true,
        error: 'Low confidence pose detection - video quality may be insufficient'
      };
    }

    return {
      success: true,
      poses: poses.map(p => ({
        keypoints: p.keypoints.map(kp => ({
          name: kp.name || '',
          x: kp.x,
          y: kp.y,
          score: kp.score || 0
        })),
        score: p.score || 0
      }))
    };
  } catch (error) {
    console.error('Error detecting pose in frame:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Detect poses in multiple frames
 * Requirements: 2.1 - Track keypoints across frames
 */
export async function detectPosesInFrames(
  framePaths: string[]
): Promise<PoseDetectionResult[]> {
  const results: PoseDetectionResult[] = [];
  
  for (const framePath of framePaths) {
    const result = await detectPoseInFrame(framePath);
    results.push(result);
  }

  return results;
}

/**
 * Convert detected keypoints to BodyKeypoints format
 */
export function convertToBodyKeypoints(pose: DetectedPose): BodyKeypoints {
  const getPoint = (name: string): Point => {
    const kp = pose.keypoints.find(k => k.name === name);
    return kp ? { x: kp.x, y: kp.y, confidence: kp.score } : { x: 0, y: 0, confidence: 0 };
  };

  return {
    head: getPoint('nose'),
    shoulders: [
      getPoint('left_shoulder'),
      getPoint('right_shoulder')
    ],
    hips: [
      getPoint('left_hip'),
      getPoint('right_hip')
    ],
    knees: [
      getPoint('left_knee'),
      getPoint('right_knee')
    ],
    ankles: [
      getPoint('left_ankle'),
      getPoint('right_ankle')
    ],
    arms: [
      getPoint('left_elbow'),
      getPoint('right_elbow'),
      getPoint('left_wrist'),
      getPoint('right_wrist')
    ]
  };
}

/**
 * Check if video quality is sufficient for analysis
 * Requirements: 2.4 - Handle low quality video
 */
export function isVideoQualitySufficient(
  results: PoseDetectionResult[]
): { sufficient: boolean; reason?: string } {
  // Calculate percentage of successful detections
  const successfulDetections = results.filter(r => r.success).length;
  const successRate = successfulDetections / results.length;

  // Require at least 70% successful detections
  if (successRate < 0.7) {
    return {
      sufficient: false,
      reason: `Only ${Math.round(successRate * 100)}% of frames had successful pose detection. Video quality may be insufficient.`
    };
  }

  // Check average confidence
  const avgConfidences = results
    .filter(r => r.success && r.poses && r.poses.length > 0)
    .map(r => r.poses![0].score);
  
  if (avgConfidences.length === 0) {
    return {
      sufficient: false,
      reason: 'No successful pose detections found'
    };
  }

  const overallAvgConfidence = avgConfidences.reduce((a, b) => a + b, 0) / avgConfidences.length;
  
  if (overallAvgConfidence < 0.4) {
    return {
      sufficient: false,
      reason: `Average detection confidence (${Math.round(overallAvgConfidence * 100)}%) is too low. Please provide a clearer video.`
    };
  }

  return { sufficient: true };
}

/**
 * Cleanup detector resources
 */
export async function cleanupDetector(): Promise<void> {
  if (detector) {
    detector.dispose();
    detector = null;
  }
}

export default {
  initializePoseDetector,
  detectPoseInFrame,
  detectPosesInFrames,
  convertToBodyKeypoints,
  isVideoQualitySufficient,
  cleanupDetector
};
