import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import pool from '../config/database';

/**
 * Database migration runner
 * Executes SQL migration files in order
 */

interface Migration {
  filename: string;
  sql: string;
}

async function loadMigrations(): Promise<Migration[]> {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort(); // Ensures migrations run in order

  return files.map(filename => ({
    filename,
    sql: fs.readFileSync(path.join(migrationsDir, filename), 'utf-8')
  }));
}

async function createMigrationsTable(client: Pool): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) UNIQUE NOT NULL,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function getAppliedMigrations(client: Pool): Promise<string[]> {
  const result = await client.query(
    'SELECT filename FROM schema_migrations ORDER BY id'
  );
  return result.rows.map(row => row.filename);
}

async function applyMigration(client: Pool, migration: Migration): Promise<void> {
  console.log(`Applying migration: ${migration.filename}`);
  
  try {
    // Execute migration in a transaction
    await client.query('BEGIN');
    await client.query(migration.sql);
    await client.query(
      'INSERT INTO schema_migrations (filename) VALUES ($1)',
      [migration.filename]
    );
    await client.query('COMMIT');
    
    console.log(`✓ Successfully applied: ${migration.filename}`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

export async function runMigrations(): Promise<void> {
  try {
    console.log('Starting database migrations...');
    
    // Create migrations tracking table
    await createMigrationsTable(pool);
    
    // Load all migration files
    const migrations = await loadMigrations();
    console.log(`Found ${migrations.length} migration file(s)`);
    
    // Get already applied migrations
    const appliedMigrations = await getAppliedMigrations(pool);
    console.log(`${appliedMigrations.length} migration(s) already applied`);
    
    // Apply pending migrations
    const pendingMigrations = migrations.filter(
      m => !appliedMigrations.includes(m.filename)
    );
    
    if (pendingMigrations.length === 0) {
      console.log('No pending migrations');
      return;
    }
    
    console.log(`Applying ${pendingMigrations.length} pending migration(s)...`);
    
    for (const migration of pendingMigrations) {
      await applyMigration(pool, migration);
    }
    
    console.log('✓ All migrations completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log('Migration process completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration process failed:', error);
      process.exit(1);
    });
}
