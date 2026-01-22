import Queue from 'bull';

const redisConfig = {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
  },
};

// Create job queue for video analysis
export const videoAnalysisQueue = new Queue('video-analysis', redisConfig);

// Queue event handlers
videoAnalysisQueue.on('error', (error) => {
  console.error('Queue error:', error);
});

videoAnalysisQueue.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err);
});

videoAnalysisQueue.on('completed', (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

export default videoAnalysisQueue;
