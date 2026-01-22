/**
 * Musicality Analysis Module
 * Analyzes timing and rhythm alignment with music
 * Requirements: 2.1 - Extract audio, detect beats, analyze musicality
 */

import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs';
import { promisify } from 'util';
import { MusicAnalysis, TechnicalObservation } from '../services/videoAnalysisService';

const unlink = promisify(fs.unlink);

export interface BeatDetectionResult {
  tempo: number;
  beats: number[];
  confidence: number;
}

/**
 * Extract audio from video file
 * Requirements: 2.1 - Extract audio from video
 */
export async function extractAudio(
  videoPath: string,
  outputPath: string
): Promise<{ success: boolean; error?: string }> {
  return new Promise((resolve) => {
    ffmpeg(videoPath)
      .output(outputPath)
      .audioCodec('pcm_s16le')
      .audioFrequency(44100)
      .audioChannels(1)
      .format('wav')
      .on('end', () => {
        resolve({ success: true });
      })
      .on('error', (err) => {
        console.error('Error extracting audio:', err);
        resolve({ success: false, error: err.message });
      })
      .run();
  });
}

/**
 * Detect beats and tempo in audio
 * Requirements: 2.1 - Detect beats and tempo
 * 
 * Note: This is a simplified implementation. In production, you would use
 * a more sophisticated beat detection library or service.
 */
export async function detectBeats(_audioPath: string): Promise<BeatDetectionResult> {
  try {
    // For now, return a placeholder result
    // In production, you would use a library like music-tempo or essentia.js
    // or call an external service for beat detection
    
    // Placeholder: assume 120 BPM (common ballet tempo)
    const tempo = 120;
    const beatInterval = 60 / tempo; // seconds per beat
    
    // Generate beat timestamps (placeholder)
    const beats: number[] = [];
    for (let i = 0; i < 120; i++) { // Assume 2-minute video
      beats.push(i * beatInterval);
    }

    return {
      tempo,
      beats,
      confidence: 0.7
    };
  } catch (error) {
    console.error('Error detecting beats:', error);
    return {
      tempo: 120,
      beats: [],
      confidence: 0
    };
  }
}

/**
 * Analyze movement timing relative to musical beats
 * Requirements: 2.1 - Compare movement timing to musical beats
 */
export function analyzeMovementTiming(
  observations: TechnicalObservation[],
  beats: number[]
): number {
  if (beats.length === 0 || observations.length === 0) {
    return 5; // Neutral score if no data
  }

  try {
    // Find significant movements (changes in quality scores)
    const movements: number[] = [];
    for (let i = 1; i < observations.length; i++) {
      const qualityChange = Math.abs(observations[i].quality - observations[i - 1].quality);
      if (qualityChange > 2) { // Significant movement
        movements.push(observations[i].timestamp);
      }
    }

    if (movements.length === 0) {
      return 5; // No significant movements detected
    }

    // Calculate how well movements align with beats
    let alignmentScore = 0;
    for (const movement of movements) {
      // Find closest beat
      const closestBeat = beats.reduce((prev, curr) => 
        Math.abs(curr - movement) < Math.abs(prev - movement) ? curr : prev
      );
      
      const timeDiff = Math.abs(movement - closestBeat);
      
      // Score based on proximity to beat (within 0.2 seconds is good)
      if (timeDiff < 0.2) {
        alignmentScore += 10;
      } else if (timeDiff < 0.5) {
        alignmentScore += 7;
      } else if (timeDiff < 1.0) {
        alignmentScore += 4;
      }
    }

    const avgScore = alignmentScore / movements.length;
    return Math.min(10, Math.max(0, avgScore));
  } catch (error) {
    console.error('Error analyzing movement timing:', error);
    return 5;
  }
}

/**
 * Analyze rhythm accuracy
 * Check if movements maintain consistent timing
 */
export function analyzeRhythmAccuracy(
  observations: TechnicalObservation[]
): number {
  if (observations.length < 10) {
    return 5; // Not enough data
  }

  try {
    // Calculate intervals between significant movements
    const movements: number[] = [];
    for (let i = 1; i < observations.length; i++) {
      const qualityChange = Math.abs(observations[i].quality - observations[i - 1].quality);
      if (qualityChange > 2) {
        movements.push(observations[i].timestamp);
      }
    }

    if (movements.length < 3) {
      return 5; // Not enough movements
    }

    // Calculate intervals
    const intervals: number[] = [];
    for (let i = 1; i < movements.length; i++) {
      intervals.push(movements[i] - movements[i - 1]);
    }

    // Check consistency of intervals (standard deviation)
    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((sum, interval) => 
      sum + Math.pow(interval - avgInterval, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);

    // Lower standard deviation = more consistent rhythm
    const consistencyScore = Math.max(0, 10 - stdDev * 5);
    
    return Math.min(10, Math.max(0, consistencyScore));
  } catch (error) {
    console.error('Error analyzing rhythm accuracy:', error);
    return 5;
  }
}

/**
 * Analyze musical expression
 * Check for dynamic variation in movements
 */
export function analyzeMusicalExpression(
  observations: TechnicalObservation[]
): number {
  if (observations.length < 10) {
    return 5; // Not enough data
  }

  try {
    // Calculate variation in quality scores (dynamic range)
    const qualities = observations.map(obs => obs.quality);
    const maxQuality = Math.max(...qualities);
    const minQuality = Math.min(...qualities);
    const range = maxQuality - minQuality;

    // Good expression shows variation (but not too erratic)
    // Ideal range is 3-6 points
    let expressionScore = 0;
    if (range >= 3 && range <= 6) {
      expressionScore = 10;
    } else if (range >= 2 && range <= 7) {
      expressionScore = 7;
    } else if (range >= 1 && range <= 8) {
      expressionScore = 5;
    } else {
      expressionScore = 3;
    }

    return Math.min(10, Math.max(0, expressionScore));
  } catch (error) {
    console.error('Error analyzing musical expression:', error);
    return 5;
  }
}

/**
 * Perform complete musicality analysis
 * Requirements: 2.1 - Generate musicality scores
 */
export async function analyzeMusicality(
  videoPath: string,
  observations: TechnicalObservation[]
): Promise<MusicAnalysis> {
  try {
    // Extract audio
    const audioPath = videoPath.replace(/\.[^.]+$/, '.wav');
    const audioResult = await extractAudio(videoPath, audioPath);

    let tempoAlignment = 5;
    let rhythmAccuracy = 5;

    if (audioResult.success) {
      // Detect beats
      const beatResult = await detectBeats(audioPath);
      
      // Analyze timing alignment
      tempoAlignment = analyzeMovementTiming(observations, beatResult.beats);
      
      // Analyze rhythm accuracy
      rhythmAccuracy = analyzeRhythmAccuracy(observations);

      // Cleanup audio file
      try {
        await unlink(audioPath);
      } catch (err) {
        console.error('Error cleaning up audio file:', err);
      }
    }

    // Analyze musical expression
    const musicalExpression = analyzeMusicalExpression(observations);

    return {
      tempoAlignment: Math.round(tempoAlignment * 10) / 10,
      rhythmAccuracy: Math.round(rhythmAccuracy * 10) / 10,
      musicalExpression: Math.round(musicalExpression * 10) / 10
    };
  } catch (error) {
    console.error('Error analyzing musicality:', error);
    // Return neutral scores on error
    return {
      tempoAlignment: 5,
      rhythmAccuracy: 5,
      musicalExpression: 5
    };
  }
}

/**
 * Cleanup audio files
 */
export async function cleanupAudioFiles(videoPath: string): Promise<void> {
  try {
    const audioPath = videoPath.replace(/\.[^.]+$/, '.wav');
    if (fs.existsSync(audioPath)) {
      await unlink(audioPath);
    }
  } catch (error) {
    console.error('Error cleaning up audio files:', error);
  }
}

export default {
  extractAudio,
  detectBeats,
  analyzeMovementTiming,
  analyzeRhythmAccuracy,
  analyzeMusicalExpression,
  analyzeMusicality,
  cleanupAudioFiles
};
