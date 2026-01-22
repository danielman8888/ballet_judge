/**
 * ShareLink model and validation
 * Represents a shareable link for a feedback report
 */

export interface ShareLink {
  id: string;
  submissionId: string;
  urlToken: string;
  expiresAt: Date;
  createdAt: Date;
  revokedAt: Date | null;
}

export interface ShareLinkCreateInput {
  submissionId: string;
  urlToken: string;
  expiresAt: Date;
}

export interface ShareLinkResponse {
  id: string;
  submissionId: string;
  url: string; // Full shareable URL
  expiresAt: Date;
  createdAt: Date;
  revoked: boolean;
}

/**
 * Validation functions for ShareLink model
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const EXPIRATION_DAYS = 30;

/**
 * Validates URL token format
 * Requirements: 7.2 - Unique secure token
 */
export function validateUrlToken(token: string): ValidationResult {
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'URL token is required' };
  }

  if (token.length < 32) {
    return { valid: false, error: 'URL token must be at least 32 characters for security' };
  }

  // Check for valid characters (alphanumeric and some special chars)
  const validTokenRegex = /^[A-Za-z0-9_-]+$/;
  if (!validTokenRegex.test(token)) {
    return { valid: false, error: 'URL token contains invalid characters' };
  }

  return { valid: true };
}

/**
 * Validates expiration date
 * Requirements: 7.2 - 30-day expiration
 */
export function validateExpirationDate(expiresAt: Date, createdAt: Date = new Date()): ValidationResult {
  if (!(expiresAt instanceof Date) || isNaN(expiresAt.getTime())) {
    return { valid: false, error: 'Invalid expiration date' };
  }

  if (expiresAt <= createdAt) {
    return { valid: false, error: 'Expiration date must be in the future' };
  }

  // Calculate expected expiration (30 days from creation)
  const expectedExpiration = new Date(createdAt);
  expectedExpiration.setDate(expectedExpiration.getDate() + EXPIRATION_DAYS);

  // Allow some tolerance for timing differences (1 hour)
  const timeDiff = Math.abs(expiresAt.getTime() - expectedExpiration.getTime());
  const oneHour = 60 * 60 * 1000;

  if (timeDiff > oneHour) {
    return { 
      valid: false, 
      error: `Expiration date must be exactly ${EXPIRATION_DAYS} days from creation` 
    };
  }

  return { valid: true };
}

/**
 * Checks if a share link is currently valid (not expired and not revoked)
 * Requirements: 7.3, 7.4 - Link access control and revocation
 */
export function isShareLinkValid(shareLink: ShareLink): boolean {
  const now = new Date();
  
  // Check if revoked
  if (shareLink.revokedAt !== null) {
    return false;
  }

  // Check if expired
  if (shareLink.expiresAt <= now) {
    return false;
  }

  return true;
}

/**
 * Validates share link creation input
 * Requirements: 7.2 - Share link generation
 */
export function validateShareLinkInput(input: ShareLinkCreateInput): ValidationResult {
  if (!input.submissionId || typeof input.submissionId !== 'string') {
    return { valid: false, error: 'Submission ID is required' };
  }

  const tokenValidation = validateUrlToken(input.urlToken);
  if (!tokenValidation.valid) {
    return tokenValidation;
  }

  const expirationValidation = validateExpirationDate(input.expiresAt);
  if (!expirationValidation.valid) {
    return expirationValidation;
  }

  return { valid: true };
}

/**
 * Generates a secure random token for share links
 */
export function generateSecureToken(): string {
  // Generate a cryptographically secure random token
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const tokenLength = 64;
  let token = '';
  
  // Use crypto.randomBytes for secure random generation
  const crypto = require('crypto');
  const randomBytes = crypto.randomBytes(tokenLength);
  
  for (let i = 0; i < tokenLength; i++) {
    token += chars[randomBytes[i] % chars.length];
  }
  
  return token;
}

/**
 * Calculates expiration date (30 days from now)
 */
export function calculateExpirationDate(fromDate: Date = new Date()): Date {
  const expiresAt = new Date(fromDate);
  expiresAt.setDate(expiresAt.getDate() + EXPIRATION_DAYS);
  return expiresAt;
}

/**
 * Converts ShareLink to ShareLinkResponse
 */
export function toShareLinkResponse(shareLink: ShareLink, baseUrl: string = ''): ShareLinkResponse {
  return {
    id: shareLink.id,
    submissionId: shareLink.submissionId,
    url: `${baseUrl}/share/${shareLink.urlToken}`,
    expiresAt: shareLink.expiresAt,
    createdAt: shareLink.createdAt,
    revoked: shareLink.revokedAt !== null
  };
}
