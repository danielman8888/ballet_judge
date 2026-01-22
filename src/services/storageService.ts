/**
 * Storage Service
 * Handles video file storage with support for local filesystem and AWS S3
 * Requirements: 1.3 - Store video securely and generate unique submission identifier
 */

import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

export interface StorageConfig {
  type: 'local' | 's3';
  localPath?: string;
  s3Bucket?: string;
  s3Region?: string;
}

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Get storage configuration from environment variables
 */
function getStorageConfig(): StorageConfig {
  const storageType = (process.env.STORAGE_TYPE || 'local') as 'local' | 's3';
  
  return {
    type: storageType,
    localPath: process.env.STORAGE_PATH || './uploads',
    s3Bucket: process.env.AWS_S3_BUCKET,
    s3Region: process.env.AWS_REGION || 'us-east-1'
  };
}

/**
 * Generate unique filename for uploaded video
 * Requirements: 1.3 - Generate unique submission identifier
 */
export function generateUniqueFilename(originalFilename: string): string {
  const uuid = randomUUID();
  const extension = path.extname(originalFilename).toLowerCase();
  return `${uuid}${extension}`;
}

/**
 * Ensure upload directory exists (for local storage)
 */
function ensureUploadDirectory(uploadPath: string): void {
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }
}

/**
 * Upload file to local filesystem
 * Requirements: 1.3 - Store video securely
 */
async function uploadToLocal(
  fileBuffer: Buffer,
  filename: string,
  config: StorageConfig
): Promise<UploadResult> {
  try {
    const uploadPath = config.localPath || './uploads';
    ensureUploadDirectory(uploadPath);
    
    const filePath = path.join(uploadPath, filename);
    
    // Write file to disk
    await fs.promises.writeFile(filePath, fileBuffer);
    
    // Return relative URL for local storage
    const url = `/uploads/${filename}`;
    
    return {
      success: true,
      url
    };
  } catch (error) {
    console.error('Error uploading to local storage:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error during upload'
    };
  }
}

/**
 * Upload file to AWS S3
 * Requirements: 1.3 - Store video securely
 * Note: This is a placeholder for S3 implementation
 * In production, this would use AWS SDK to upload to S3
 */
async function uploadToS3(
  fileBuffer: Buffer,
  filename: string,
  config: StorageConfig
): Promise<UploadResult> {
  // TODO: Implement S3 upload when AWS SDK is added
  // For now, fall back to local storage in development
  console.warn('S3 upload not yet implemented, falling back to local storage');
  return uploadToLocal(fileBuffer, filename, { ...config, type: 'local' });
}

/**
 * Main upload function that routes to appropriate storage backend
 * Requirements: 1.3 - Store video securely and generate unique submission identifier
 */
export async function uploadVideo(
  fileBuffer: Buffer,
  originalFilename: string
): Promise<UploadResult> {
  const config = getStorageConfig();
  const uniqueFilename = generateUniqueFilename(originalFilename);
  
  if (config.type === 's3') {
    return uploadToS3(fileBuffer, uniqueFilename, config);
  } else {
    return uploadToLocal(fileBuffer, uniqueFilename, config);
  }
}

/**
 * Delete video file from storage
 * Used for cleanup when submission is deleted
 */
export async function deleteVideo(videoUrl: string): Promise<boolean> {
  const config = getStorageConfig();
  
  if (config.type === 'local') {
    try {
      // Extract filename from URL
      const filename = path.basename(videoUrl);
      const uploadPath = config.localPath || './uploads';
      const filePath = path.join(uploadPath, filename);
      
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting video from local storage:', error);
      return false;
    }
  } else {
    // TODO: Implement S3 deletion when AWS SDK is added
    console.warn('S3 deletion not yet implemented');
    return false;
  }
}

export default {
  uploadVideo,
  deleteVideo,
  generateUniqueFilename
};
