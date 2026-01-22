/**
 * Variation routes
 * Handles HTTP endpoints for variation library
 */

import { Router, Request, Response } from 'express';
import { getAllVariations, getVariationById } from '../services/variationService';

const router = Router();

/**
 * GET /api/variations
 * Returns list of all variations with metadata
 * Requirements: 6.1, 6.3
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    const variations = await getAllVariations();
    
    res.status(200).json({
      success: true,
      count: variations.length,
      data: variations
    });
  } catch (error) {
    console.error('Error fetching variations:', error);
    res.status(500).json({
      error: {
        code: 'VARIATIONS_FETCH_ERROR',
        message: 'Failed to retrieve variations from the library'
      }
    });
  }
});

/**
 * GET /api/variations/:id
 * Returns a specific variation by ID
 * Requirements: 6.3
 */
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      res.status(400).json({
        error: {
          code: 'INVALID_VARIATION_ID',
          message: 'Invalid variation ID format'
        }
      });
      return;
    }
    
    const variation = await getVariationById(id);
    
    if (!variation) {
      res.status(404).json({
        error: {
          code: 'VARIATION_NOT_FOUND',
          message: 'Variation not found'
        }
      });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: variation
    });
  } catch (error) {
    console.error('Error fetching variation:', error);
    res.status(500).json({
      error: {
        code: 'VARIATION_FETCH_ERROR',
        message: 'Failed to retrieve variation'
      }
    });
  }
});

export default router;

