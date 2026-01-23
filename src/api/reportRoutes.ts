/**
 * Report API Routes
 * Handles feedback report retrieval and management
 * Requirements: 3.5, 5.1, 5.2, 5.3, 8.5
 */

import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware';
import pool from '../config/database';
import { getSubmissionById } from '../services/submissionService';

const router = Router();

/**
 * GET /api/reports/:submissionId
 * Retrieve feedback report for a submission
 * Requirements: 3.5 - Make report available to student
 * Requirements: 8.5 - Data isolation (user can only access their own reports)
 */
router.get('/:submissionId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { submissionId } = req.params;
    const userId = (req as any).user.userId;

    // Verify user owns the submission (data isolation)
    const submission = await getSubmissionById(submissionId, userId);
    
    if (!submission) {
      return res.status(404).json({
        error: {
          code: 'SUBMISSION_NOT_FOUND',
          message: 'Submission not found or you do not have access to it'
        }
      });
    }

    // Check if submission is completed
    if (submission.status !== 'completed') {
      return res.status(400).json({
        error: {
          code: 'REPORT_NOT_READY',
          message: `Report is not ready yet. Current status: ${submission.status}`
        }
      });
    }

    // Retrieve feedback report
    const query = `
      SELECT 
        id,
        submission_id as "submissionId",
        overall_score as "overallScore",
        category_scores as "categoryScores",
        strengths,
        growth_areas as "growthAreas",
        generated_at as "generatedAt"
      FROM feedback_reports
      WHERE submission_id = $1
    `;

    const result = await pool.query(query, [submissionId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: {
          code: 'REPORT_NOT_FOUND',
          message: 'Feedback report not found for this submission'
        }
      });
    }

    const report = result.rows[0];

    // Parse JSON fields
    report.categoryScores = JSON.parse(report.categoryScores);
    report.strengths = JSON.parse(report.strengths);
    report.growthAreas = JSON.parse(report.growthAreas);

    res.json(report);
  } catch (error) {
    console.error('Error retrieving report:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve feedback report'
      }
    });
  }
});

/**
 * GET /api/users/:userId/submissions
 * Get submission history for a user
 * Requirements: 5.1 - Maintain chronological history
 * Requirements: 5.2 - Display submission dates, variation names, and overall scores
 */
router.get('/users/:userId/submissions', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const authenticatedUserId = (req as any).user.userId;

    // Verify user can only access their own submissions (data isolation)
    if (userId !== authenticatedUserId) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You can only access your own submission history'
        }
      });
    }

    // Get submissions with feedback reports and variation names
    const query = `
      SELECT 
        s.id,
        s.submitted_at as "submittedAt",
        v.name as "variationName",
        fr.overall_score as "overallScore",
        s.status
      FROM submissions s
      LEFT JOIN variations v ON s.variation_id = v.id
      LEFT JOIN feedback_reports fr ON s.id = fr.submission_id
      WHERE s.user_id = $1
      ORDER BY s.submitted_at DESC
    `;

    const result = await pool.query(query, [userId]);

    res.json({
      submissions: result.rows
    });
  } catch (error) {
    console.error('Error retrieving submission history:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve submission history'
      }
    });
  }
});

export default router;
