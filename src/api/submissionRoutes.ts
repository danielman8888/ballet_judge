/**
 * Submission API Routes
 * Handles video upload and submission management
 * Requirements: 1.1, 1.2, 1.3, 1.5, 6.2, 8.1
 */

import express, { Request, Response } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/authMiddleware';
import { uploadVideo } from '../services/storageService';
import { 
  createSubmission, 
  getSubmissionStatus 
} from '../services/submissionService';
import { 
  validateVideoFormat, 
  validateFileSize 
} from '../models/Submission';
import { queueVideoAnalysis } from '../services/videoAnalysisService';

const router = express.Router();

// Configure multer for memory storage (we'll handle file storage ourselves)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit (Requirement 1.2)
  }
});

/**
 * POST /api/submissions
 * Upload video and create submission
 * Requirements: 1.1, 1.2, 1.3, 1.5, 6.2, 8.1
 */
router.post(
  '/',
  authenticate,
  upload.single('video'),
  async (req: Request, res: Response) => {
    try {
      // Requirement 8.1 - Authentication required
      if (!req.user || !req.user.userId) {
        return res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required'
          }
        });
      }

      // Check if file was uploaded
      if (!req.file) {
        return res.status(400).json({
          error: {
            code: 'NO_FILE',
            message: 'No video file provided'
          }
        });
      }

      // Requirement 1.1 - Validate video format (MP4, MOV, AVI)
      const formatValidation = validateVideoFormat(req.file.originalname);
      if (!formatValidation.valid) {
        return res.status(400).json({
          error: {
            code: 'INVALID_FORMAT',
            message: formatValidation.error
          }
        });
      }

      // Requirement 1.2 - Validate file size (< 500MB)
      const sizeValidation = validateFileSize(req.file.size);
      if (!sizeValidation.valid) {
        return res.status(400).json({
          error: {
            code: 'FILE_TOO_LARGE',
            message: sizeValidation.error,
            details: {
              maxSize: 500 * 1024 * 1024,
              actualSize: req.file.size
            }
          }
        });
      }

      // Get variation ID from request body
      // Requirement 6.2 - Variation selection required
      const variationId = req.body.variationId || null;

      // Requirement 1.3 - Store video in storage service
      const uploadResult = await uploadVideo(
        req.file.buffer,
        req.file.originalname
      );

      if (!uploadResult.success || !uploadResult.url) {
        return res.status(500).json({
          error: {
            code: 'UPLOAD_FAILED',
            message: uploadResult.error || 'Failed to upload video'
          }
        });
      }

      // Requirement 1.3, 1.5 - Create submission record with 'pending' status
      const submission = await createSubmission({
        userId: req.user.userId,
        variationId: variationId,
        videoUrl: uploadResult.url
      });

      // Requirement 2.5 - Queue video analysis job
      await queueVideoAnalysis(
        submission.id,
        uploadResult.url,
        variationId
      );

      // Requirement 1.5 - Return submission ID
      return res.status(201).json({
        id: submission.id,
        status: submission.status,
        submittedAt: submission.submittedAt,
        message: 'Video uploaded successfully'
      });

    } catch (error) {
      console.error('Error in submission upload:', error);
      
      // Requirement 1.4 - Provide clear error message for invalid submissions
      return res.status(500).json({
        error: {
          code: 'SUBMISSION_FAILED',
          message: error instanceof Error ? error.message : 'Failed to process submission'
        }
      });
    }
  }
);

/**
 * GET /api/submissions/:id/status
 * Get submission status
 * Requirements: 1.5, 2.5
 */
router.get(
  '/:id/status',
  authenticate,
  async (req: Request, res: Response) => {
    try {
      // Requirement 8.1 - Authentication required
      if (!req.user || !req.user.userId) {
        return res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required'
          }
        });
      }

      const submissionId = req.params.id;

      // Requirement 1.5, 2.5 - Return current status of submission
      // Requirement 8.5 - Data isolation (only return user's own submissions)
      const status = await getSubmissionStatus(submissionId, req.user.userId);

      if (!status) {
        return res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Submission not found'
          }
        });
      }

      return res.status(200).json(status);

    } catch (error) {
      console.error('Error fetching submission status:', error);
      return res.status(500).json({
        error: {
          code: 'FETCH_FAILED',
          message: 'Failed to fetch submission status'
        }
      });
    }
  }
);

/**
 * GET /api/submissions/:id
 * Get full submission details
 * Requirements: 8.5 - Data isolation
 */
router.get(
  '/:id',
  authenticate,
  async (req: Request, res: Response) => {
    try {
      if (!req.user || !req.user.userId) {
        return res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required'
          }
        });
      }

      const submissionId = req.params.id;
      const { getSubmissionById } = await import('../services/submissionService');
      
      const submission = await getSubmissionById(submissionId, req.user.userId);

      if (!submission) {
        return res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Submission not found'
          }
        });
      }

      return res.status(200).json(submission);

    } catch (error) {
      console.error('Error fetching submission:', error);
      return res.status(500).json({
        error: {
          code: 'FETCH_FAILED',
          message: 'Failed to fetch submission'
        }
      });
    }
  }
);

export default router;
