/**
 * Video Analysis Job Processor
 * Processes video analysis jobs from the queue
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5
 */

import { Job } from 'bull';
import path from 'path';
import videoAnalysisQueue from '../config/redis';
import pool from '../config/database';
import { updateSubmissionStatus, getSubmissionById } from '../services/submissionService';
import { getVariationById } from '../services/variationService';
import { 
  VideoAnalysisJobData, 
  AnalysisResult,
  TechnicalObservation
} from '../services/videoAnalysisService';
import { generateFeedbackReport, saveFeedbackReport } from '../services/feedbackGeneratorService';
import { extractFrames, getFramePaths, cleanupFrames } from './frameExtractor';
import { 
  initializePoseDetector, 
  detectPosesInFrames, 
  convertToBodyKeypoints,
  isVideoQualitySufficient 
} from './poseDetector';
import { analyzeTechnicalElements, aggregateObservations } from './technicalAnalyzer';
import { analyzeMusicality, cleanupAudioFiles } from './musicalityAnalyzer';

/**
 * Process video analysis job
 * This is the main entry point for video analysis
 */
async function processVideoAnalysis(job: Job<VideoAnalysisJobData>): Promise<AnalysisResult> {
  const { submissionId, videoUrl } = job.data;
  
  console.log(`Processing video analysis for submission ${submissionId}`);
  
  const frameDir = path.join(process.env.TEMP_DIR || './temp', `frames-${submissionId}`);
  
  try {
    // Update progress
    await job.progress(10);
    
    // Step 1: Extract frames from video
    console.log(`Extracting frames for submission ${submissionId}`);
    const extractionResult = await extractFrames(videoUrl, frameDir, 30);
    
    if (!extractionResult.success) {
      throw new Error(`Frame extraction failed: ${extractionResult.error}`);
    }
    
    await job.progress(30);
    
    // Step 2: Get frame paths
    const framePaths = await getFramePaths(frameDir);
    console.log(`Extracted ${framePaths.length} frames`);
    
    // Sample frames (analyze every 3rd frame to reduce processing time)
    const sampledFrames = framePaths.filter((_, index) => index % 3 === 0);
    
    await job.progress(40);
    
    // Step 3: Initialize pose detector
    await initializePoseDetector();
    
    // Step 4: Detect poses in frames
    console.log(`Detecting poses in ${sampledFrames.length} frames`);
    const poseResults = await detectPosesInFrames(sampledFrames);
    
    await job.progress(60);
    
    // Step 5: Check video quality
    const qualityCheck = isVideoQualitySufficient(poseResults);
    if (!qualityCheck.sufficient) {
      await cleanupFrames(frameDir);
      throw new Error(qualityCheck.reason || 'Video quality insufficient for analysis');
    }
    
    // Step 6: Analyze technical elements
    console.log(`Analyzing technical elements`);
    const allObservations: TechnicalObservation[] = [];
    
    for (let i = 0; i < poseResults.length; i++) {
      const result = poseResults[i];
      if (result.success && result.poses && result.poses.length > 0) {
        const keypoints = convertToBodyKeypoints(result.poses[0]);
        const timestamp = (i * 3) / 30; // Calculate timestamp based on frame index
        const observations = analyzeTechnicalElements(keypoints, timestamp, i);
        allObservations.push(...observations);
      }
    }
    
    await job.progress(80);
    
    // Step 7: Analyze musicality
    console.log(`Analyzing musicality`);
    const musicality = await analyzeMusicality(videoUrl, allObservations);
    
    await job.progress(90);
    
    // Step 8: Calculate overall quality
    const elementScores = aggregateObservations(allObservations);
    const technicalAvg = Array.from(elementScores.values()).reduce((a, b) => a + b, 0) / elementScores.size;
    const musicalityAvg = (musicality.tempoAlignment + musicality.rhythmAccuracy + musicality.musicalExpression) / 3;
    const overallQuality = (technicalAvg + musicalityAvg) / 2;
    
    // Step 9: Cleanup
    await cleanupFrames(frameDir);
    await cleanupAudioFiles(videoUrl);
    
    await job.progress(100);
    
    const result: AnalysisResult = {
      submissionId,
      technicalObservations: allObservations,
      musicality,
      overallQuality: Math.round(overallQuality * 10) / 10
    };
    
    console.log(`Video analysis completed for submission ${submissionId}`);
    console.log(`Overall quality: ${result.overallQuality}/10`);
    
    return result;
  } catch (error) {
    console.error(`Error processing video analysis for submission ${submissionId}:`, error);
    
    // Cleanup on error
    try {
      await cleanupFrames(frameDir);
      await cleanupAudioFiles(videoUrl);
    } catch (cleanupError) {
      console.error('Error during cleanup:', cleanupError);
    }
    
    await updateSubmissionStatus(submissionId, 'failed', error instanceof Error ? error.message : 'Video analysis failed');
    throw error;
  }
}

/**
 * Initialize the job processor
 */
export function initializeProcessor(): void {
  videoAnalysisQueue.process(async (job: Job<VideoAnalysisJobData>) => {
    return await processVideoAnalysis(job);
  });

  // Handle job completion
  videoAnalysisQueue.on('completed', async (job: Job<VideoAnalysisJobData>, result: AnalysisResult) => {
    console.log(`Job ${job.id} completed for submission ${job.data.submissionId}`);
    
    try {
      // Get submission and variation details
      const submission = await getSubmissionById(job.data.submissionId);
      let variationName: string | undefined;
      
      if (submission && submission.variationId) {
        const variation = await getVariationById(submission.variationId);
        variationName = variation?.name;
      }
      
      // Generate feedback report from analysis result
      const feedbackReport = generateFeedbackReport(result, variationName);
      
      // Save feedback report to database
      await saveFeedbackReport(feedbackReport, pool);
      
      console.log(`Feedback report generated for submission ${job.data.submissionId}`);
      
      // Update submission status to completed
      await updateSubmissionStatus(job.data.submissionId, 'completed');
    } catch (error) {
      console.error(`Error generating feedback report for submission ${job.data.submissionId}:`, error);
      await updateSubmissionStatus(
        job.data.submissionId, 
        'failed', 
        'Failed to generate feedback report'
      );
    }
  });

  // Handle job failure
  videoAnalysisQueue.on('failed', async (job: Job<VideoAnalysisJobData>, err: Error) => {
    console.error(`Job ${job.id} failed for submission ${job.data.submissionId}:`, err);
    await updateSubmissionStatus(
      job.data.submissionId, 
      'failed', 
      err.message || 'Video analysis failed'
    );
  });

  console.log('Video analysis processor initialized');
}

export default {
  initializeProcessor,
  processVideoAnalysis
};
