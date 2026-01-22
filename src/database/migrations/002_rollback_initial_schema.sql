-- Rollback script for initial schema
-- This migration removes all tables created in 001_initial_schema.sql
-- Use with caution - this will delete all data

-- Drop tables in reverse order of dependencies
DROP TABLE IF EXISTS share_links CASCADE;
DROP TABLE IF EXISTS feedback_reports CASCADE;
DROP TABLE IF EXISTS submissions CASCADE;
DROP TABLE IF EXISTS variations CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop the trigger function
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- Note: We don't drop the pgcrypto extension as it might be used by other applications
