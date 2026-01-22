/**
 * Submission Integration Tests
 * Tests video upload and submission management
 * Requirements: 1.1, 1.2, 1.3, 1.5, 6.2, 8.1
 */

import { 
  validateVideoFormat, 
  validateFileSize,
  validateSubmissionInput 
} from '../models/Submission';

describe('Submission Validation', () => {
  describe('Video Format Validation', () => {
    test('should accept MP4 format', () => {
      const result = validateVideoFormat('video.mp4');
      expect(result.valid).toBe(true);
    });

    test('should accept MOV format', () => {
      const result = validateVideoFormat('video.mov');
      expect(result.valid).toBe(true);
    });

    test('should accept AVI format', () => {
      const result = validateVideoFormat('video.avi');
      expect(result.valid).toBe(true);
    });

    test('should accept uppercase extensions', () => {
      const result = validateVideoFormat('video.MP4');
      expect(result.valid).toBe(true);
    });

    test('should reject unsupported formats', () => {
      const result = validateVideoFormat('video.mkv');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Invalid video format');
    });

    test('should reject non-video files', () => {
      const result = validateVideoFormat('document.pdf');
      expect(result.valid).toBe(false);
    });

    test('should reject empty filename', () => {
      const result = validateVideoFormat('');
      expect(result.valid).toBe(false);
    });
  });

  describe('File Size Validation', () => {
    test('should accept files under 500MB', () => {
      const result = validateFileSize(100 * 1024 * 1024); // 100MB
      expect(result.valid).toBe(true);
    });

    test('should accept files exactly at 500MB limit', () => {
      const result = validateFileSize(500 * 1024 * 1024); // 500MB
      expect(result.valid).toBe(true);
    });

    test('should reject files over 500MB', () => {
      const result = validateFileSize(501 * 1024 * 1024); // 501MB
      expect(result.valid).toBe(false);
      expect(result.error).toContain('exceeds maximum');
    });

    test('should reject empty files', () => {
      const result = validateFileSize(0);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('empty');
    });

    test('should reject negative file sizes', () => {
      const result = validateFileSize(-1);
      expect(result.valid).toBe(false);
    });
  });

  describe('Submission Input Validation', () => {
    test('should accept valid submission input', () => {
      const result = validateSubmissionInput({
        userId: 'user-123',
        variationId: 'var-456',
        videoUrl: '/uploads/video.mp4'
      });
      expect(result.valid).toBe(true);
    });

    test('should accept null variation ID for custom variations', () => {
      const result = validateSubmissionInput({
        userId: 'user-123',
        variationId: null,
        videoUrl: '/uploads/video.mp4'
      });
      expect(result.valid).toBe(true);
    });

    test('should reject missing user ID', () => {
      const result = validateSubmissionInput({
        userId: '',
        variationId: 'var-456',
        videoUrl: '/uploads/video.mp4'
      });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('User ID');
    });

    test('should reject missing video URL', () => {
      const result = validateSubmissionInput({
        userId: 'user-123',
        variationId: 'var-456',
        videoUrl: ''
      });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Video URL');
    });
  });
});

describe('Storage Service', () => {
  describe('Unique Filename Generation', () => {
    test('should generate unique filenames', () => {
      const { generateUniqueFilename } = require('../services/storageService');
      
      const filename1 = generateUniqueFilename('video.mp4');
      const filename2 = generateUniqueFilename('video.mp4');
      
      expect(filename1).not.toBe(filename2);
      expect(filename1).toMatch(/\.mp4$/);
      expect(filename2).toMatch(/\.mp4$/);
    });

    test('should preserve file extension', () => {
      const { generateUniqueFilename } = require('../services/storageService');
      
      const mp4File = generateUniqueFilename('video.mp4');
      const movFile = generateUniqueFilename('video.mov');
      const aviFile = generateUniqueFilename('video.avi');
      
      expect(mp4File).toMatch(/\.mp4$/);
      expect(movFile).toMatch(/\.mov$/);
      expect(aviFile).toMatch(/\.avi$/);
    });

    test('should handle uppercase extensions', () => {
      const { generateUniqueFilename } = require('../services/storageService');
      
      const filename = generateUniqueFilename('video.MP4');
      expect(filename).toMatch(/\.mp4$/i);
    });
  });
});
