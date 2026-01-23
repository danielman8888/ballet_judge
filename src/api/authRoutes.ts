/**
 * Authentication API Routes
 * Handles user registration, login, and password reset
 */

import { Router, Request, Response } from 'express';
import { registerUser, loginUser, generatePasswordResetToken, resetPassword } from '../services/authService';

const router = Router();

/**
 * POST /api/auth/register
 * Register a new user
 * Requirements: 8.1, 8.2
 */
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        error: {
          code: 'MISSING_FIELDS',
          message: 'Email and password are required'
        }
      });
      return;
    }

    const authToken = await registerUser({ email, password });

    res.status(201).json({
      success: true,
      token: authToken.token,
      user: authToken.user
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    
    if (error.message.includes('already exists')) {
      res.status(409).json({
        error: {
          code: 'USER_EXISTS',
          message: error.message
        }
      });
      return;
    }

    if (error.message.includes('email') || error.message.includes('password')) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message
        }
      });
      return;
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to register user'
      }
    });
  }
});

/**
 * POST /api/auth/login
 * Login user and return JWT token
 * Requirements: 8.3
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        error: {
          code: 'MISSING_FIELDS',
          message: 'Email and password are required'
        }
      });
      return;
    }

    const authToken = await loginUser(email, password);

    res.status(200).json({
      success: true,
      token: authToken.token,
      user: authToken.user
    });
  } catch (error: any) {
    console.error('Login error:', error);
    
    if (error.message === 'Invalid credentials') {
      res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password'
        }
      });
      return;
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to login'
      }
    });
  }
});

/**
 * POST /api/auth/reset-password
 * Request password reset (generates token and sends email)
 * Requirements: 8.4
 */
router.post('/reset-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({
        error: {
          code: 'MISSING_EMAIL',
          message: 'Email is required'
        }
      });
      return;
    }

    const resetToken = await generatePasswordResetToken(email);

    // TODO: Send email with reset token
    // For now, we'll return the token in the response (mock)
    console.log(`Password reset token for ${email}: ${resetToken.token}`);
    console.log(`Mock email: Click here to reset your password: http://localhost:3000/reset?token=${resetToken.token}`);

    // In production, don't return the token - just send success message
    res.status(200).json({
      success: true,
      message: 'If an account exists with this email, a password reset link has been sent',
      // Mock: Include token in response for testing
      mockToken: resetToken.token,
      mockExpiresAt: resetToken.expiresAt
    });
  } catch (error: any) {
    console.error('Password reset error:', error);
    
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to process password reset request'
      }
    });
  }
});

/**
 * POST /api/auth/reset-password/confirm
 * Confirm password reset with token and new password
 * Requirements: 8.4
 */
router.post('/reset-password/confirm', async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      res.status(400).json({
        error: {
          code: 'MISSING_FIELDS',
          message: 'Token and new password are required'
        }
      });
      return;
    }

    await resetPassword(token, newPassword);

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully'
    });
  } catch (error: any) {
    console.error('Password reset confirmation error:', error);
    
    if (error.message.includes('token') || error.message.includes('expired')) {
      res.status(400).json({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired reset token'
        }
      });
      return;
    }

    if (error.message.includes('password')) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message
        }
      });
      return;
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to reset password'
      }
    });
  }
});

export default router;
