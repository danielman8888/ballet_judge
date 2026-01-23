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
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.get('/api', (_req, res) => {
  res.json({ message: 'Ballet Variation Judge API' });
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
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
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
