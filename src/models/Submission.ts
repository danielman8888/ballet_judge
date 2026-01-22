/**
 * Submission model and validation
 * Represents a video submission for analysis
 */

export type SubmissionStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Submission {
  id: string;
  userId: string;
  variationId: string | null;
  videoUrl: string;
  status: SubmissionStatus;
  submittedAt: Date;
  completedAt: Date | null;
  errorMessage: string | null;
}

export interface SubmissionCreateInput {
  userId: string;
  variationId: string | null;
  videoUrl: string;
}

export interface SubmissionResponse {
  id: string;
  userId: string;
  variationId: string | null;
  videoUrl: string;
  status: SubmissionStatus;
  submittedAt: Date;
  completedAt: Date | null;
  errorMessage: string | null;
}

export interface SubmissionStatusResponse {
  id: string;
  status: SubmissionStatus;
  submittedAt: Date;
  completedAt: Date | null;
  errorMessage: string | null;
}

/**
 * Validation functions for Submission model
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

// Supported video formats
const SUPPORTED_VIDEO_FORMATS = ['.mp4', '.mov', '.avi'];
const MAX_FILE_SIZE_BYTES = 500 * 1024 * 1024; // 500MB

/**
 * Validates video file format
 * Requirements: 1.1 - Accept MP4, MOV, AVI formats
 */
export function validateVideoFormat(filename: string): ValidationResult {
  if (!filename || typeof filename !== 'string') {
    return { valid: false, error: 'Filename is required' };
  }

  const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
  
  if (!SUPPORTED_VIDEO_FORMATS.includes(extension)) {
    return { 
      valid: false, 
      error: `Invalid video format. Supported formats: ${SUPPORTED_VIDEO_FORMATS.join(', ')}` 
    };
  }

  return { valid: true };
}

/**
 * Validates video file size
 * Requirements: 1.2 - File size must be under 500MB
 */
export function validateFileSize(sizeInBytes: number): ValidationResult {
  if (typeof sizeInBytes !== 'number' || sizeInBytes < 0) {
    return { valid: false, error: 'Invalid file size' };
  }

  if (sizeInBytes > MAX_FILE_SIZE_BYTES) {
    const sizeMB = Math.round(sizeInBytes / (1024 * 1024));
    return { 
      valid: false, 
      error: `File size (${sizeMB}MB) exceeds maximum allowed size (500MB)` 
    };
  }

  if (sizeInBytes === 0) {
    return { valid: false, error: 'File is empty' };
  }

  return { valid: true };
}

/**
 * Validates submission status
 */
export function validateSubmissionStatus(status: string): ValidationResult {
  const validStatuses: SubmissionStatus[] = ['pending', 'processing', 'completed', 'failed'];
  
  if (!validStatuses.includes(status as SubmissionStatus)) {
    return { 
      valid: false, 
      error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
    };
  }

  return { valid: true };
}

/**
 * Validates submission creation input
 * Requirements: 1.1, 1.2, 1.3 - Video submission validation
 */
export function validateSubmissionInput(input: SubmissionCreateInput): ValidationResult {
  if (!input.userId || typeof input.userId !== 'string') {
    return { valid: false, error: 'User ID is required' };
  }

  if (!input.videoUrl || typeof input.videoUrl !== 'string') {
    return { valid: false, error: 'Video URL is required' };
  }

  // Note: variationId can be null for custom variations (Requirement 6.4)
  if (input.variationId !== null && typeof input.variationId !== 'string') {
    return { valid: false, error: 'Variation ID must be a string or null' };
  }

  return { valid: true };
}

/**
 * Converts Submission to SubmissionResponse
 */
export function toSubmissionResponse(submission: Submission): SubmissionResponse {
  return {
    id: submission.id,
    userId: submission.userId,
    variationId: submission.variationId,
    videoUrl: submission.videoUrl,
    status: submission.status,
    submittedAt: submission.submittedAt,
    completedAt: submission.completedAt,
    errorMessage: submission.errorMessage
  };
}

/**
 * Converts Submission to SubmissionStatusResponse
 */
export function toSubmissionStatusResponse(submission: Submission): SubmissionStatusResponse {
  return {
    id: submission.id,
    status: submission.status,
    submittedAt: submission.submittedAt,
    completedAt: submission.completedAt,
    errorMessage: submission.errorMessage
  };
}
