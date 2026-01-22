/**
 * Video Analysis Service
 * Handles video analysis job processing
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5
 */

import videoAnalysisQueue from '../config/redis';
import { updateSubmissionStatus } from './submissionService';

export interface VideoAnalysisJobData {
  submissionId: string;
  videoUrl: string;
  variationId: string | null;
}

export interface AnalysisResult {
  submissionId: string;
  technicalObservations: TechnicalObservation[];
  musicality: MusicAnalysis;
  overallQuality: number;
}

export interface TechnicalObservation {
  timestamp: number;
  element: string;
  quality: number;
  notes: string;
  keypoints?: BodyKeypoints;
}

export interface BodyKeypoints {
  head: Point;
  shoulders: Point[];
  hips: Point[];
  knees: Point[];
  ankles: Point[];
  arms: Point[];
}

export interface Point {
  x: number;
  y: number;
  confidence?: number;
}

export interface MusicAnalysis {
  tempoAlignment: number;
  rhythmAccuracy: number;
  musicalExpression: number;
}

export interface FeedbackReport {
  submissionId: string;
  overallScore: number;
  categoryScores: CategoryScore[];
  strengths: FeedbackItem[];
  growthAreas: FeedbackItem[];
  variationName?: string;
  generatedAt: Date;
}

export interface CategoryScore {
  category: 'posture' | 'alignment' | 'turnout' | 'extension' | 'musicality' | 'artistry';
  score: number;
  comments: string;
}

export interface FeedbackItem {
  description: string;
  category: string;
  timestamp: number;
  suggestion?: string;
}

/**
 * Add a video analysis job to the queue
 * Requirements: 2.5 - Job queue management
 */
export async function queueVideoAnalysis(
  submissionId: string,
  videoUrl: string,
  variationId: string | null
): Promise<void> {
  const jobData: VideoAnalysisJobData = {
    submissionId,
    videoUrl,
    variationId
  };

  try {
    await videoAnalysisQueue.add(jobData, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000
      },
      timeout: 600000 // 10 minutes
    });

    // Update submission status to processing
    await updateSubmissionStatus(submissionId, 'processing');
    
    console.log(`Video analysis job queued for submission ${submissionId}`);
  } catch (error) {
    console.error('Error queueing video analysis:', error);
    await updateSubmissionStatus(submissionId, 'failed', 'Failed to queue analysis job');
    throw error;
  }
}

/**
 * Get job status by submission ID
 * Requirements: 2.5 - Job status tracking
 */
export async function getJobStatus(submissionId: string): Promise<string | null> {
  try {
    const jobs = await videoAnalysisQueue.getJobs(['waiting', 'active', 'completed', 'failed']);
    const job = jobs.find(j => j.data.submissionId === submissionId);
    
    if (!job) {
      return null;
    }

    const state = await job.getState();
    return state;
  } catch (error) {
    console.error('Error getting job status:', error);
    return null;
  }
}

export default {
  queueVideoAnalysis,
  getJobStatus
};
