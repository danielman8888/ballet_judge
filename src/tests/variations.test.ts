/**
 * Tests for variation library functionality
 */

import { getAllVariations, getVariationById } from '../services/variationService';
import pool from '../config/database';

describe('Variation Service', () => {
  afterAll(async () => {
    await pool.end();
  });

  describe('getAllVariations', () => {
    it('should return an array of variations', async () => {
      const variations = await getAllVariations();
      
      expect(Array.isArray(variations)).toBe(true);
      
      // If variations exist, verify structure
      if (variations.length > 0) {
        const variation = variations[0];
        expect(variation).toHaveProperty('id');
        expect(variation).toHaveProperty('name');
        expect(variation).toHaveProperty('composer');
        expect(variation).toHaveProperty('ballet');
        expect(variation).toHaveProperty('technicalElements');
        expect(variation).toHaveProperty('expectedDuration');
        expect(Array.isArray(variation.technicalElements)).toBe(true);
      }
    });

    it('should return variations ordered by name', async () => {
      const variations = await getAllVariations();
      
      if (variations.length > 1) {
        for (let i = 0; i < variations.length - 1; i++) {
          expect(variations[i].name.localeCompare(variations[i + 1].name)).toBeLessThanOrEqual(0);
        }
      }
    });
  });

  describe('getVariationById', () => {
    it('should return null for non-existent variation', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const variation = await getVariationById(fakeId);
      
      expect(variation).toBeNull();
    });

    it('should return a variation when it exists', async () => {
      // First get all variations to get a valid ID
      const variations = await getAllVariations();
      
      if (variations.length > 0) {
        const firstVariation = variations[0];
        const retrieved = await getVariationById(firstVariation.id);
        
        expect(retrieved).not.toBeNull();
        expect(retrieved?.id).toBe(firstVariation.id);
        expect(retrieved?.name).toBe(firstVariation.name);
      }
    });
  });
});

