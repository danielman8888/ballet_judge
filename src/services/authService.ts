/**
 * Authentication Service
 * Handles user registration, login, and password management
 */

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/database';
import { UserCreateInput, UserResponse, validateUserRegistration } from '../models/User';

const BCRYPT_COST_FACTOR = 12;
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

export interface AuthToken {
  token: string;
  user: UserResponse;
}

export interface PasswordResetToken {
  token: string;
  expiresAt: Date;
}

/**
 * Register a new user
 * Requirements: 8.1, 8.2
 */
export async function registerUser(input: UserCreateInput): Promise<AuthToken> {
  // Validate input
  const validation = validateUserRegistration(input);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // Check if user already exists
  const existingUserQuery = 'SELECT id FROM users WHERE email = $1';
  const existingUser = await pool.query(existingUserQuery, [input.email.toLowerCase()]);
  
  if (existingUser.rows.length > 0) {
    throw new Error('User with this email already exists');
  }

  // Hash password with bcrypt (cost factor 12)
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST_FACTOR);

  // Insert user into database
  const insertQuery = `
    INSERT INTO users (email, password_hash, created_at, updated_at)
    VALUES ($1, $2, NOW(), NOW())
    RETURNING id, email, created_at, updated_at
  `;
  
  const result = await pool.query(insertQuery, [input.email.toLowerCase(), passwordHash]);
  
  if (result.rows.length === 0) {
    throw new Error('Failed to create user');
  }

  const user = result.rows[0];

  // Generate JWT token with 24-hour expiration
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
  );

  const userResponse: UserResponse = {
    id: user.id,
    email: user.email,
    createdAt: user.created_at,
    updatedAt: user.updated_at
  };

  return {
    token,
    user: userResponse
  };
}

/**
 * Login user and generate JWT token
 * Requirements: 8.3
 */
export async function loginUser(email: string, password: string): Promise<AuthToken> {
  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  // Find user by email
  const query = 'SELECT id, email, password_hash, created_at, updated_at FROM users WHERE email = $1';
  const result = await pool.query(query, [email.toLowerCase()]);

  if (result.rows.length === 0) {
    throw new Error('Invalid credentials');
  }

  const user = result.rows[0];

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  
  if (!isPasswordValid) {
    throw new Error('Invalid credentials');
  }

  // Generate JWT token with 24-hour expiration
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
  );

  const userResponse: UserResponse = {
    id: user.id,
    email: user.email,
    createdAt: user.created_at,
    updatedAt: user.updated_at
  };

  return {
    token,
    user: userResponse
  };
}

/**
 * Generate password reset token
 * Requirements: 8.4
 */
export async function generatePasswordResetToken(email: string): Promise<PasswordResetToken> {
  if (!email) {
    throw new Error('Email is required');
  }

  // Check if user exists
  const userQuery = 'SELECT id FROM users WHERE email = $1';
  const userResult = await pool.query(userQuery, [email.toLowerCase()]);

  if (userResult.rows.length === 0) {
    // For security, don't reveal if email exists
    // Return a fake token that won't work
    const fakeToken = jwt.sign({ fake: true }, JWT_SECRET, { expiresIn: '1h' });
    return {
      token: fakeToken,
      expiresAt: new Date(Date.now() + 3600000)
    };
  }

  const userId = userResult.rows[0].id;

  // Generate secure reset token (valid for 1 hour)
  const resetToken = jwt.sign(
    { userId, type: 'password-reset' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

  // Store reset token in database (optional - for revocation capability)
  // For now, we'll just return the token
  
  return {
    token: resetToken,
    expiresAt
  };
}

/**
 * Verify JWT token and extract user ID
 * Used by authentication middleware
 */
export function verifyToken(token: string): { userId: string; email: string } {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    if (decoded.type === 'password-reset') {
      throw new Error('Invalid token type');
    }
    
    return {
      userId: decoded.userId,
      email: decoded.email
    };
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

/**
 * Verify password reset token
 */
export function verifyPasswordResetToken(token: string): { userId: string } {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    if (decoded.type !== 'password-reset') {
      throw new Error('Invalid token type');
    }
    
    if (decoded.fake) {
      throw new Error('Invalid token');
    }
    
    return {
      userId: decoded.userId
    };
  } catch (error) {
    throw new Error('Invalid or expired reset token');
  }
}

/**
 * Reset user password
 * Requirements: 8.4
 */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  // Verify token
  const { userId } = verifyPasswordResetToken(token);

  // Validate new password
  const { validatePassword } = require('../models/User');
  const validation = validatePassword(newPassword);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // Hash new password
  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST_FACTOR);

  // Update password in database
  const updateQuery = `
    UPDATE users 
    SET password_hash = $1, updated_at = NOW()
    WHERE id = $2
  `;
  
  await pool.query(updateQuery, [passwordHash, userId]);
}
