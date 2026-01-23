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
  res.json({ status: 'ok', message: 'Ballet Variation Judge API is running' });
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
  console.log(`🎭 Ballet Variation Judge API running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
