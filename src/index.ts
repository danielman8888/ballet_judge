/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🎭 BALLET VARIATION JUDGE - PRODUCTION MODE
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * This is the FULL PRODUCTION server with complete video analysis capabilities.
 * 
 * Features:
 * - ✅ User authentication (register/login)
 * - ✅ Video upload
 * - ✅ Variation library
 * - ✅ Real video analysis (TensorFlow.js + MediaPipe)
 * - ✅ Background job processing (Bull + Redis)
 * - ✅ Pose detection and movement analysis
 * - ✅ Technical, artistic, and musicality scoring
 * 
 * Requirements:
 * - PostgreSQL database
 * - Redis server
 * - TensorFlow.js dependencies
 * - MediaPipe models
 * - FFmpeg for video processing
 * 
 * To run: npm run start:prod
 * 
 * For DEMO mode without heavy dependencies, use:
 * npm run start:demo (runs src/index-demo.ts)
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './config/database';
import videoAnalysisQueue from './config/redis';
import authRoutes from './api/authRoutes';
import variationRoutes from './api/variationRoutes';
import submissionRoutes from './api/submissionRoutes';
import reportRoutes from './api/reportRoutes';
import { initializeProcessor } from './analysis/videoProcessor';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Initialize video analysis processor
initializeProcessor();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded videos (for local storage)
app.use('/uploads', express.static(process.env.STORAGE_PATH || './uploads'));

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ 
    status: 'ok', 
    mode: 'PRODUCTION',
    timestamp: new Date().toISOString(),
    features: {
      authentication: true,
      videoUpload: true,
      realAnalysis: true,
      backgroundProcessing: true
    }
  });
});

// API routes
app.get('/api', (_req, res) => {
  res.json({ message: 'Ballet Variation Judge API - Production Mode' });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Variation routes
app.use('/api/variations', variationRoutes);

// Submission routes
app.use('/api/submissions', submissionRoutes);

// Report routes
app.use('/api/reports', reportRoutes);

// Start server
const server = app.listen(PORT, () => {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('🎭 Ballet Variation Judge API - PRODUCTION MODE');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`📍 Server: http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`⚡ Mode: PRODUCTION (full video analysis with TensorFlow)`);
  console.log('═══════════════════════════════════════════════════════════════');
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(async () => {
    console.log('HTTP server closed');
    await pool.end();
    await videoAnalysisQueue.close();
    process.exit(0);
  });
});

export default app;
