/**
 * Submission Service
 * Handles video submission business logic
 * Requirements: 1.1, 1.2, 1.3, 1.5, 6.2, 8.1
 */

import pool from '../config/database';
import { 
  Submission, 
  SubmissionCreateInput, 
  SubmissionResponse,
  SubmissionStatusResponse,
  toSubmissionResponse,
  toSubmissionStatusResponse,
  validateSubmissionInput
} from '../models/Submission';

/**
 * Create a new submission in the database
 * Requirements: 1.3, 1.5 - Store submission with pending status
 */
export async function createSubmission(
  input: SubmissionCreateInput
): Promise<SubmissionResponse> {
  // Validate input
  const validation = validateSubmissionInput(input);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const query = `
    INSERT INTO submissions (user_id, variation_id, video_url, status, submitted_at)
    VALUES ($1, $2, $3, 'pending', NOW())
    RETURNING 
      id, 
      user_id as "userId", 
      variation_id as "variationId", 
      video_url as "videoUrl", 
      status, 
      submitted_at as "submittedAt", 
      completed_at as "completedAt",
      error_message as "errorMessage"
  `;

  try {
    const result = await pool.query(query, [
      input.userId,
      input.variationId,
      input.videoUrl
    ]);

    const submission: Submission = result.rows[0];
    return toSubmissionResponse(submission);
  } catch (error) {
    console.error('Error creating submission:', error);
    throw new Error('Failed to create submission');
  }
}

/**
 * Get submission by ID
 * Requirements: 1.5, 2.5 - Retrieve submission status
 */
export async function getSubmissionById(
  submissionId: string,
  userId?: string
): Promise<Submission | null> {
  let query = `
    SELECT 
      id, 
      user_id as "userId", 
      variation_id as "variationId", 
      video_url as "videoUrl", 
      status, 
      submitted_at as "submittedAt", 
      completed_at as "completedAt",
      error_message as "errorMessage"
    FROM submissions
    WHERE id = $1
  `;

  const params: any[] = [submissionId];

  // If userId is provided, ensure data isolation (Requirement 8.5)
  if (userId) {
    query += ' AND user_id = $2';
    params.push(userId);
  }

  try {
    const result = await pool.query(query, params);
    
    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0] as Submission;
  } catch (error) {
    console.error('Error fetching submission:', error);
    throw new Error('Failed to fetch submission');
  }
}

/**
 * Get submission status by ID
 * Requirements: 1.5, 2.5 - Return current status of submission
 */
export async function getSubmissionStatus(
  submissionId: string,
  userId?: string
): Promise<SubmissionStatusResponse | null> {
  const submission = await getSubmissionById(submissionId, userId);
  
  if (!submission) {
    return null;
  }

  return toSubmissionStatusResponse(submission);
}

/**
 * Update submission status
 * Used by the analysis engine to update processing status
 */
export async function updateSubmissionStatus(
  submissionId: string,
  status: 'pending' | 'processing' | 'completed' | 'failed',
  errorMessage?: string
): Promise<void> {
  const query = `
    UPDATE submissions
    SET 
      status = $1::varchar,
      completed_at = CASE WHEN $1::varchar IN ('completed', 'failed') THEN NOW() ELSE completed_at END,
      error_message = $2
    WHERE id = $3
  `;

  try {
    await pool.query(query, [status, errorMessage || null, submissionId]);
  } catch (error) {
    console.error('Error updating submission status:', error);
    throw new Error('Failed to update submission status');
  }
}

/**
 * Get all submissions for a user
 * Requirements: 5.1, 5.2 - Retrieve submission history
 */
export async function getUserSubmissions(
  userId: string
): Promise<SubmissionResponse[]> {
  const query = `
    SELECT 
      id, 
      user_id as "userId", 
      variation_id as "variationId", 
      video_url as "videoUrl", 
      status, 
      submitted_at as "submittedAt", 
      completed_at as "completedAt",
      error_message as "errorMessage"
    FROM submissions
    WHERE user_id = $1
    ORDER BY submitted_at DESC
  `;

  try {
    const result = await pool.query(query, [userId]);
    return result.rows.map((row: Submission) => toSubmissionResponse(row));
  } catch (error) {
    console.error('Error fetching user submissions:', error);
    throw new Error('Failed to fetch user submissions');
  }
}

export default {
  createSubmission,
  getSubmissionById,
  getSubmissionStatus,
  updateSubmissionStatus,
  getUserSubmissions
};
