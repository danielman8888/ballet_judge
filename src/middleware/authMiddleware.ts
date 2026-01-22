/**
 * Authentication Middleware
 * Verifies JWT tokens and protects routes
 * Requirements: 8.1, 8.5
 */

import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../services/authService';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
      };
    }
  }
}

/**
 * Authentication middleware
 * Verifies JWT token from Authorization header
 * Requirements: 8.1
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({
        error: {
          code: 'NO_TOKEN',
          message: 'Authentication required'
        }
      });
      return;
    }

    // Extract token (format: "Bearer <token>")
    const parts = authHeader.split(' ');
    
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      res.status(401).json({
        error: {
          code: 'INVALID_TOKEN_FORMAT',
          message: 'Invalid authorization header format. Expected: Bearer <token>'
        }
      });
      return;
    }

    const token = parts[1];

    // Verify token
    const decoded = verifyToken(token);

    // Attach user info to request
    req.user = {
      userId: decoded.userId,
      email: decoded.email
    };

    next();
  } catch (error: any) {
    console.error('Authentication error:', error);
    
    res.status(401).json({
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired token'
      }
    });
  }
}

/**
 * Authorization middleware - checks if user owns the resource
 * Requirements: 8.5 - Data isolation
 */
export function authorizeResourceOwner(resourceUserIdParam: string = 'userId') {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required'
          }
        });
        return;
      }

      const resourceUserId = req.params[resourceUserIdParam];

      if (!resourceUserId) {
        res.status(400).json({
          error: {
            code: 'MISSING_PARAMETER',
            message: `Missing ${resourceUserIdParam} parameter`
          }
        });
        return;
      }

      // Check if the authenticated user is the owner of the resource
      if (req.user.userId !== resourceUserId) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to access this resource'
          }
        });
        return;
      }

      next();
    } catch (error: any) {
      console.error('Authorization error:', error);
      
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Authorization check failed'
        }
      });
    }
  };
}

/**
 * Optional authentication middleware
 * Attaches user info if token is present, but doesn't require it
 */
export function optionalAuthenticate(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      // No token provided, continue without user info
      next();
      return;
    }

    const parts = authHeader.split(' ');
    
    if (parts.length === 2 && parts[0] === 'Bearer') {
      const token = parts[1];
      
      try {
        const decoded = verifyToken(token);
        req.user = {
          userId: decoded.userId,
          email: decoded.email
        };
      } catch (error) {
        // Invalid token, but continue without user info
        console.warn('Invalid token in optional auth:', error);
      }
    }

    next();
  } catch (error: any) {
    console.error('Optional authentication error:', error);
    next();
  }
}
