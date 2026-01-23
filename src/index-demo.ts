/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🎭 BALLET VARIATION JUDGE - DEMO MODE
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * This is the SIMPLIFIED DEMO server for quick testing and demonstrations.
 * 
 * Features:
 * - ✅ User authentication (register/login)
 * - ✅ Video upload
 * - ✅ Variation library
 * - ✅ Mock report generation (automatic after 3 seconds)
 * - ❌ NO real video analysis (TensorFlow/MediaPipe)
 * - ❌ NO background job processing (Bull/Redis)
 * 
 * Use this for:
 * - Quick demos
 * - Testing UI/UX
 * - Development without heavy dependencies
 * 
 * To run: npm run start:demo
 * 
 * For FULL functionality with real video analysis, use:
 * npm run start:prod (runs src/index.ts)
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './api/authRoutes';
import submissionRoutes from './api/submissionRoutes';
import reportRoutes from './api/reportRoutes';
import variationRoutes from './api/variationRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ 
    status: 'ok', 
    mode: 'DEMO',
    message: 'Ballet Variation Judge API is running in DEMO mode (mock reports)',
    features: {
      authentication: true,
      videoUpload: true,
      mockReports: true,
      realAnalysis: false
    }
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/variations', variationRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/reports', reportRoutes);

// Error handling
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('🎭 Ballet Variation Judge API - DEMO MODE');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`📍 Server: http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
  console.log(`⚡ Mode: DEMO (mock reports, no real video analysis)`);
  console.log('═══════════════════════════════════════════════════════════════');
});
