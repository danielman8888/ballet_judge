-- Ballet Variation Judge - Initial Database Schema
-- This migration creates all core tables with proper constraints and indexes

-- Enable UUID extension for generating unique identifiers
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table
-- Stores user account information for authentication
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Index for faster email lookups during authentication
CREATE INDEX idx_users_email ON users(email);

-- Variations library table
-- Stores predefined ballet variations with their technical requirements
CREATE TABLE variations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  composer VARCHAR(255),
  ballet VARCHAR(255),
  technical_elements TEXT[],
  expected_duration INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT positive_duration CHECK (expected_duration IS NULL OR expected_duration > 0)
);

-- Index for faster variation name searches
CREATE INDEX idx_variations_name ON variations(name);
CREATE INDEX idx_variations_ballet ON variations(ballet);

-- Submissions table
-- Tracks video submissions and their processing status
CREATE TABLE submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  variation_id UUID REFERENCES variations(id) ON DELETE SET NULL,
  video_url TEXT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  error_message TEXT,
  CONSTRAINT valid_status CHECK (status IN ('pending', 'processing', 'completed', 'failed'))
);

-- Indexes for performance optimization
CREATE INDEX idx_submissions_user_id ON submissions(user_id);
CREATE INDEX idx_submissions_status ON submissions(status);
CREATE INDEX idx_submissions_submitted_at ON submissions(submitted_at DESC);
CREATE INDEX idx_submissions_user_variation ON submissions(user_id, variation_id);

-- Feedback reports table
-- Stores generated feedback with scores and recommendations
CREATE TABLE feedback_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID UNIQUE NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  overall_score DECIMAL(3,1) NOT NULL,
  category_scores JSONB NOT NULL,
  strengths JSONB NOT NULL,
  growth_areas JSONB NOT NULL,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_overall_score CHECK (overall_score >= 0 AND overall_score <= 10)
);

-- Index for faster report lookups by submission
CREATE INDEX idx_feedback_reports_submission_id ON feedback_reports(submission_id);
CREATE INDEX idx_feedback_reports_generated_at ON feedback_reports(generated_at DESC);

-- Share links table
-- Manages shareable links for reports with expiration
CREATE TABLE share_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  url_token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  revoked_at TIMESTAMP,
  CONSTRAINT valid_expiration CHECK (expires_at > created_at)
);

-- Indexes for share link lookups and cleanup
CREATE INDEX idx_share_links_url_token ON share_links(url_token);
CREATE INDEX idx_share_links_expires_at ON share_links(expires_at);
CREATE INDEX idx_share_links_submission_id ON share_links(submission_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at on users table
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE users IS 'User accounts for authentication and data isolation';
COMMENT ON TABLE variations IS 'Library of ballet variations with technical requirements';
COMMENT ON TABLE submissions IS 'Video submissions with processing status tracking';
COMMENT ON TABLE feedback_reports IS 'Generated feedback reports with scores and recommendations';
COMMENT ON TABLE share_links IS 'Shareable links for reports with expiration and revocation';

COMMENT ON COLUMN submissions.status IS 'Processing status: pending, processing, completed, or failed';
COMMENT ON COLUMN feedback_reports.category_scores IS 'JSON object with scores for posture, alignment, turnout, extension, musicality, artistry';
COMMENT ON COLUMN feedback_reports.strengths IS 'JSON array of strength items with description, timestamp, and category';
COMMENT ON COLUMN feedback_reports.growth_areas IS 'JSON array of growth area items with description, suggestion, timestamp, and category';
COMMENT ON COLUMN share_links.url_token IS 'Unique secure token for shareable URL';
