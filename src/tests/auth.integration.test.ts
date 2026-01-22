/**
 * Authentication Integration Tests
 * Tests the authentication endpoints and service
 */

import { registerUser, loginUser, generatePasswordResetToken, resetPassword, verifyToken } from '../services/authService';
import pool from '../config/database';

describe('Authentication Service Integration Tests', () => {
  // Clean up test users after tests
  afterAll(async () => {
    try {
      await pool.query("DELETE FROM users WHERE email LIKE 'test%@example.com'");
      await pool.end();
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  });

  describe('User Registration', () => {
    test('should register a new user with valid credentials', async () => {
      const email = `test${Date.now()}@example.com`;
      const password = 'password123';

      const user = await registerUser({ email, password });

      expect(user).toBeDefined();
      expect(user.id).toBeDefined();
      expect(user.email).toBe(email.toLowerCase());
      expect(user.createdAt).toBeDefined();
      expect(user.updatedAt).toBeDefined();
    });

    test('should reject registration with invalid email', async () => {
      const email = 'invalid-email';
      const password = 'password123';

      await expect(registerUser({ email, password })).rejects.toThrow('Invalid email format');
    });

    test('should reject registration with short password', async () => {
      const email = `test${Date.now()}@example.com`;
      const password = 'short';

      await expect(registerUser({ email, password })).rejects.toThrow('at least 8 characters');
    });

    test('should reject duplicate email registration', async () => {
      const email = `test${Date.now()}@example.com`;
      const password = 'password123';

      await registerUser({ email, password });
      await expect(registerUser({ email, password })).rejects.toThrow('already exists');
    });
  });

  describe('User Login', () => {
    test('should login with valid credentials', async () => {
      const email = `test${Date.now()}@example.com`;
      const password = 'password123';

      await registerUser({ email, password });
      const authToken = await loginUser(email, password);

      expect(authToken).toBeDefined();
      expect(authToken.token).toBeDefined();
      expect(authToken.user).toBeDefined();
      expect(authToken.user.email).toBe(email.toLowerCase());
    });

    test('should reject login with invalid password', async () => {
      const email = `test${Date.now()}@example.com`;
      const password = 'password123';

      await registerUser({ email, password });
      await expect(loginUser(email, 'wrongpassword')).rejects.toThrow('Invalid credentials');
    });

    test('should reject login with non-existent email', async () => {
      await expect(loginUser('nonexistent@example.com', 'password123')).rejects.toThrow('Invalid credentials');
    });
  });

  describe('JWT Token', () => {
    test('should generate valid JWT token on login', async () => {
      const email = `test${Date.now()}@example.com`;
      const password = 'password123';

      const user = await registerUser({ email, password });
      const authToken = await loginUser(email, password);

      const decoded = verifyToken(authToken.token);
      expect(decoded.userId).toBe(user.id);
      expect(decoded.email).toBe(email.toLowerCase());
    });

    test('should reject invalid JWT token', () => {
      expect(() => verifyToken('invalid-token')).toThrow('Invalid or expired token');
    });
  });

  describe('Password Reset', () => {
    test('should generate password reset token for existing user', async () => {
      const email = `test${Date.now()}@example.com`;
      const password = 'password123';

      await registerUser({ email, password });
      const resetToken = await generatePasswordResetToken(email);

      expect(resetToken).toBeDefined();
      expect(resetToken.token).toBeDefined();
      expect(resetToken.expiresAt).toBeDefined();
    });

    test('should reset password with valid token', async () => {
      const email = `test${Date.now()}@example.com`;
      const oldPassword = 'password123';
      const newPassword = 'newpassword456';

      await registerUser({ email, password: oldPassword });
      const resetToken = await generatePasswordResetToken(email);
      
      await resetPassword(resetToken.token, newPassword);

      // Verify old password no longer works
      await expect(loginUser(email, oldPassword)).rejects.toThrow('Invalid credentials');

      // Verify new password works
      const authToken = await loginUser(email, newPassword);
      expect(authToken).toBeDefined();
    });

    test('should reject password reset with invalid token', async () => {
      await expect(resetPassword('invalid-token', 'newpassword123')).rejects.toThrow();
    });
  });
});
