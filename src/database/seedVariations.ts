/**
 * Seed script for variations library
 * Populates the variations table with common ballet variations
 */

import pool from '../config/database';
import fs from 'fs';
import path from 'path';

async function seedVariations() {
  const client = await pool.connect();
  
  try {
    console.log('Starting variations seed...');
    
    // Read the seed SQL file
    const seedSQL = fs.readFileSync(
      path.join(__dirname, 'migrations', '003_seed_variations.sql'),
      'utf-8'
    );
    
    // Execute the seed SQL
    await client.query(seedSQL);
    
    // Get count of variations
    const result = await client.query('SELECT COUNT(*) as count FROM variations');
    const count = result.rows[0].count;
    
    console.log(`✓ Successfully seeded ${count} variations`);
    
  } catch (error) {
    console.error('Error seeding variations:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run if called directly
if (require.main === module) {
  seedVariations()
    .then(() => {
      console.log('Seed completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seed failed:', error);
      process.exit(1);
    });
}

export default seedVariations;

