/**
 * Variation service
 * Handles business logic for variation library operations
 */

import pool from '../config/database';
import { Variation, VariationResponse, toVariationResponse } from '../models/Variation';

/**
 * Retrieves all variations from the library
 */
export async function getAllVariations(): Promise<VariationResponse[]> {
  const query = `
    SELECT 
      id,
      name,
      composer,
      ballet,
      technical_elements,
      expected_duration,
      created_at
    FROM variations
    ORDER BY name ASC
  `;
  
  const result = await pool.query(query);
  
  const variations: Variation[] = result.rows.map(row => ({
    id: row.id,
    name: row.name,
    composer: row.composer,
    ballet: row.ballet,
    technicalElements: row.technical_elements || [],
    expectedDuration: row.expected_duration,
    createdAt: row.created_at
  }));
  
  return variations.map(toVariationResponse);
}

/**
 * Retrieves a specific variation by ID
 */
export async function getVariationById(id: string): Promise<VariationResponse | null> {
  const query = `
    SELECT 
      id,
      name,
      composer,
      ballet,
      technical_elements,
      expected_duration,
      created_at
    FROM variations
    WHERE id = $1
  `;
  
  const result = await pool.query(query, [id]);
  
  if (result.rows.length === 0) {
    return null;
  }
  
  const row = result.rows[0];
  const variation: Variation = {
    id: row.id,
    name: row.name,
    composer: row.composer,
    ballet: row.ballet,
    technicalElements: row.technical_elements || [],
    expectedDuration: row.expected_duration,
    createdAt: row.created_at
  };
  
  return toVariationResponse(variation);
}

