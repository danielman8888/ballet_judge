/**
 * Report API Routes
 * Handles feedback report retrieval and management
 * Requirements: 3.5, 5.1, 5.2, 5.3, 8.5
 */

import { Router, Request, Response } from 'express';
import { authenticate as authenticateToken } from '../middleware/authMiddleware';
import pool from '../config/database';
import { getSubmissionById } from '../services/submissionService';
import { generatePDF } from '../services/pdfGeneratorService';
import crypto from 'crypto';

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

    // Transform data to match frontend expectations
    // Convert category_scores object to array format
    const categoryScores = Object.entries(report.categoryScores).map(([category, data]: [string, any]) => ({
      category,
      score: data.score,
      comments: data.feedback
    }));

    // Convert strengths and growth_areas arrays to objects with required fields
    const strengths = report.strengths.map((description: string, index: number) => ({
      description,
      category: 'general',
      timestamp: index * 10 // Mock timestamp
    }));

    const growthAreas = report.growthAreas.map((description: string, index: number) => ({
      description,
      category: 'general',
      timestamp: index * 10, // Mock timestamp
      suggestion: 'Practice this area with focused attention'
    }));

    const transformedReport = {
      ...report,
      categoryScores,
      strengths,
      growthAreas
    };

    res.json(transformedReport);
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

/**
 * GET /api/reports/:submissionId/pdf
 * Download feedback report as PDF
 * Requirements: 7.1, 7.5 - Generate PDF with professional formatting
 */
router.get('/:submissionId/pdf', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { submissionId } = req.params;
    const userId = (req as any).user.userId;

    // Verify user owns the submission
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

    // Generate PDF
    const pdfDoc = generatePDF(report);

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="feedback-report-${submissionId}.pdf"`);

    // Pipe PDF to response
    pdfDoc.pipe(res);
    pdfDoc.end();
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to generate PDF report'
      }
    });
  }
});

/**
 * POST /api/reports/:submissionId/share
 * Generate a shareable link for a report
 * Requirements: 7.1, 7.2 - Create unique, secure URL with 30-day expiration
 */
router.post('/:submissionId/share', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { submissionId } = req.params;
    const userId = (req as any).user.userId;

    // Verify user owns the submission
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
          message: 'Cannot share report that is not completed yet'
        }
      });
    }

    // Generate unique secure token
    const urlToken = crypto.randomBytes(32).toString('hex');
    
    // Calculate expiration date (30 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    // Create share link in database
    const query = `
      INSERT INTO share_links (submission_id, url_token, expires_at, created_at)
      VALUES ($1, $2, $3, NOW())
      RETURNING id, url_token as "urlToken", expires_at as "expiresAt", created_at as "createdAt"
    `;

    const result = await pool.query(query, [submissionId, urlToken, expiresAt]);
    const shareLink = result.rows[0];

    // Generate full URL
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    const shareUrl = `${baseUrl}/api/share/${urlToken}`;

    res.json({
      id: shareLink.id,
      url: shareUrl,
      token: shareLink.urlToken,
      expiresAt: shareLink.expiresAt,
      createdAt: shareLink.createdAt
    });
  } catch (error) {
    console.error('Error creating share link:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to create share link'
      }
    });
  }
});

/**
 * GET /api/share/:token
 * Access a shared report via token (no authentication required)
 * Requirements: 7.3 - Display report in read-only mode
 */
router.get('/share/:token', async (req: Request, res: Response) => {
  try {
    const { token } = req.params;

    // Get share link
    const linkQuery = `
      SELECT 
        id,
        submission_id as "submissionId",
        url_token as "urlToken",
        expires_at as "expiresAt",
        revoked_at as "revokedAt"
      FROM share_links
      WHERE url_token = $1
    `;

    const linkResult = await pool.query(linkQuery, [token]);

    if (linkResult.rows.length === 0) {
      return res.status(404).json({
        error: {
          code: 'LINK_NOT_FOUND',
          message: 'Share link not found'
        }
      });
    }

    const shareLink = linkResult.rows[0];

    // Check if link is revoked
    if (shareLink.revokedAt) {
      return res.status(403).json({
        error: {
          code: 'LINK_REVOKED',
          message: 'This share link has been revoked'
        }
      });
    }

    // Check if link is expired
    if (new Date(shareLink.expiresAt) < new Date()) {
      return res.status(403).json({
        error: {
          code: 'LINK_EXPIRED',
          message: 'This share link has expired'
        }
      });
    }

    // Get the report
    const reportQuery = `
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

    const reportResult = await pool.query(reportQuery, [shareLink.submissionId]);

    if (reportResult.rows.length === 0) {
      return res.status(404).json({
        error: {
          code: 'REPORT_NOT_FOUND',
          message: 'Report not found'
        }
      });
    }

    const report = reportResult.rows[0];

    // Parse JSON fields
    report.categoryScores = JSON.parse(report.categoryScores);
    report.strengths = JSON.parse(report.strengths);
    report.growthAreas = JSON.parse(report.growthAreas);

    // Add read-only flag
    report.readOnly = true;

    res.json(report);
  } catch (error) {
    console.error('Error accessing shared report:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to access shared report'
      }
    });
  }
});

/**
 * DELETE /api/reports/share/:linkId
 * Revoke a share link
 * Requirements: 7.4 - Allow students to revoke shared links
 */
router.delete('/share/:linkId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { linkId } = req.params;
    const userId = (req as any).user.userId;

    // Get share link and verify ownership
    const query = `
      SELECT sl.id, sl.submission_id as "submissionId", s.user_id as "userId"
      FROM share_links sl
      INNER JOIN submissions s ON sl.submission_id = s.id
      WHERE sl.id = $1
    `;

    const result = await pool.query(query, [linkId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: {
          code: 'LINK_NOT_FOUND',
          message: 'Share link not found'
        }
      });
    }

    const shareLink = result.rows[0];

    // Verify user owns the submission
    if (shareLink.userId !== userId) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to revoke this link'
        }
      });
    }

    // Revoke the link
    const updateQuery = `
      UPDATE share_links
      SET revoked_at = NOW()
      WHERE id = $1
    `;

    await pool.query(updateQuery, [linkId]);

    res.json({
      message: 'Share link revoked successfully'
    });
  } catch (error) {
    console.error('Error revoking share link:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to revoke share link'
      }
    });
  }
});

/**
 * GET /api/submissions/trends
 * Get score trends for a specific variation
 * Requirements: 5.4 - Show score trends across multiple submissions of same variation
 */
router.get('/submissions/trends', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { variationId } = req.query;
    const userId = (req as any).user.userId;

    if (!variationId) {
      return res.status(400).json({
        error: {
          code: 'MISSING_PARAMETER',
          message: 'variationId query parameter is required'
        }
      });
    }

    // Get submissions with scores for this variation
    const query = `
      SELECT 
        s.id,
        s.submitted_at as "submittedAt",
        fr.overall_score as "overallScore",
        fr.category_scores as "categoryScores"
      FROM submissions s
      INNER JOIN feedback_reports fr ON s.id = fr.submission_id
      WHERE s.user_id = $1 
        AND s.variation_id = $2
        AND s.status = 'completed'
      ORDER BY s.submitted_at ASC
    `;

    const result = await pool.query(query, [userId, variationId]);

    // Parse category scores
    const trends = result.rows.map(row => ({
      submissionId: row.id,
      submittedAt: row.submittedAt,
      overallScore: row.overallScore,
      categoryScores: JSON.parse(row.categoryScores)
    }));

    res.json({
      variationId,
      trends
    });
  } catch (error) {
    console.error('Error retrieving score trends:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve score trends'
      }
    });
  }
});

/**
 * GET /api/reports/compare
 * Compare two feedback reports
 * Requirements: 5.5 - Generate comparison data structure
 */
router.get('/compare', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { submissionId1, submissionId2 } = req.query;
    const userId = (req as any).user.userId;

    if (!submissionId1 || !submissionId2) {
      return res.status(400).json({
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'Both submissionId1 and submissionId2 query parameters are required'
        }
      });
    }

    // Verify user owns both submissions
    const submission1 = await getSubmissionById(submissionId1 as string, userId);
    const submission2 = await getSubmissionById(submissionId2 as string, userId);

    if (!submission1 || !submission2) {
      return res.status(404).json({
        error: {
          code: 'SUBMISSION_NOT_FOUND',
          message: 'One or both submissions not found or you do not have access to them'
        }
      });
    }

    // Get both reports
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
      WHERE submission_id IN ($1, $2)
      ORDER BY submission_id
    `;

    const result = await pool.query(query, [submissionId1, submissionId2]);

    if (result.rows.length !== 2) {
      return res.status(404).json({
        error: {
          code: 'REPORTS_NOT_FOUND',
          message: 'Feedback reports not found for one or both submissions'
        }
      });
    }

    // Parse JSON fields for both reports
    const reports = result.rows.map(row => ({
      ...row,
      categoryScores: JSON.parse(row.categoryScores),
      strengths: JSON.parse(row.strengths),
      growthAreas: JSON.parse(row.growthAreas)
    }));

    // Calculate improvements and regressions
    const report1 = reports.find(r => r.submissionId === submissionId1);
    const report2 = reports.find(r => r.submissionId === submissionId2);

    const comparison = {
      report1,
      report2,
      overallScoreDifference: report2!.overallScore - report1!.overallScore,
      categoryComparisons: report1!.categoryScores.map((cat1: any) => {
        const cat2 = report2!.categoryScores.find((c: any) => c.category === cat1.category);
        return {
          category: cat1.category,
          score1: cat1.score,
          score2: cat2?.score || 0,
          difference: (cat2?.score || 0) - cat1.score,
          improved: (cat2?.score || 0) > cat1.score
        };
      })
    };

    res.json(comparison);
  } catch (error) {
    console.error('Error comparing reports:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to compare reports'
      }
    });
  }
});

export default router;
