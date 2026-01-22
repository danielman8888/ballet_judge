/**
 * Frame Extraction Module
 * Extracts frames from video files for analysis
 * Requirements: 2.1 - Extract frames at 30fps
 */

import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';
import { promisify } from 'util';

const mkdir = promisify(fs.mkdir);
const readdir = promisify(fs.readdir);
const unlink = promisify(fs.unlink);
const rmdir = promisify(fs.rmdir);

export interface FrameExtractionResult {
  success: boolean;
  frameDir?: string;
  frameCount?: number;
  error?: string;
}

export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
  fps: number;
}

/**
 * Get video metadata
 */
export async function getVideoMetadata(videoPath: string): Promise<VideoMetadata> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) {
        reject(err);
        return;
      }

      const videoStream = metadata.streams.find(s => s.codec_type === 'video');
      if (!videoStream) {
        reject(new Error('No video stream found'));
        return;
      }

      resolve({
        duration: metadata.format.duration || 0,
        width: videoStream.width || 0,
        height: videoStream.height || 0,
        fps: eval(videoStream.r_frame_rate || '30/1') // Convert fraction to number
      });
    });
  });
}

/**
 * Extract frames from video at specified FPS
 * Requirements: 2.1 - Extract frames at 30fps, normalize resolution
 */
export async function extractFrames(
  videoPath: string,
  outputDir: string,
  fps: number = 30,
  targetWidth: number = 1280,
  targetHeight: number = 720
): Promise<FrameExtractionResult> {
  try {
    // Create output directory if it doesn't exist
    await mkdir(outputDir, { recursive: true });

    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .fps(fps)
        .size(`${targetWidth}x${targetHeight}`)
        .output(path.join(outputDir, 'frame-%04d.jpg'))
        .on('end', async () => {
          try {
            // Count extracted frames
            const files = await readdir(outputDir);
            const frameFiles = files.filter(f => f.startsWith('frame-') && f.endsWith('.jpg'));
            
            resolve({
              success: true,
              frameDir: outputDir,
              frameCount: frameFiles.length
            });
          } catch (error) {
            reject(error);
          }
        })
        .on('error', (err) => {
          reject(err);
        })
        .run();
    });
  } catch (error) {
    console.error('Error extracting frames:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Clean up extracted frames
 */
export async function cleanupFrames(frameDir: string): Promise<void> {
  try {
    const files = await readdir(frameDir);
    
    // Delete all files in the directory
    for (const file of files) {
      await unlink(path.join(frameDir, file));
    }
    
    // Remove the directory
    await rmdir(frameDir);
  } catch (error) {
    console.error('Error cleaning up frames:', error);
  }
}

/**
 * Get frame file paths
 */
export async function getFramePaths(frameDir: string): Promise<string[]> {
  try {
    const files = await readdir(frameDir);
    const frameFiles = files
      .filter(f => f.startsWith('frame-') && f.endsWith('.jpg'))
      .sort()
      .map(f => path.join(frameDir, f));
    
    return frameFiles;
  } catch (error) {
    console.error('Error getting frame paths:', error);
    return [];
  }
}

export default {
  extractFrames,
  getVideoMetadata,
  cleanupFrames,
  getFramePaths
};
