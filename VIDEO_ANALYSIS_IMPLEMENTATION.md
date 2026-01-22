# Video Analysis Engine Implementation

## Overview

This document describes the implementation of the video analysis engine for the Ballet Variation Judge system. The engine processes uploaded ballet performance videos and generates technical feedback.

## Implemented Components

### 1. Video Processing Job Queue (Task 7.1)

**Files Created:**
- `src/services/videoAnalysisService.ts` - Service for queueing and tracking video analysis jobs
- `src/analysis/videoProcessor.ts` - Main job processor that orchestrates the analysis pipeline

**Features:**
- Bull queue integration with Redis for asynchronous processing
- Job retry logic with exponential backoff (3 attempts)
- Job timeout handling (10 minutes max)
- Progress tracking throughout the analysis pipeline
- Automatic status updates for submissions

**Integration:**
- Updated `src/api/submissionRoutes.ts` to automatically queue analysis jobs after video upload
- Updated `src/index.ts` to initialize the processor on server startup

### 2. Frame Extraction (Task 7.2)

**Files Created:**
- `src/analysis/frameExtractor.ts` - Extracts frames from video files using ffmpeg

**Features:**
- Extracts frames at 30 FPS (configurable)
- Normalizes frame resolution to 1280x720
- Retrieves video metadata (duration, dimensions, FPS)
- Automatic cleanup of temporary frame files
- Error handling for corrupted or invalid videos

**Dependencies Added:**
- `fluent-ffmpeg` - FFmpeg wrapper for Node.js
- `@types/fluent-ffmpeg` - TypeScript definitions

### 3. Pose Detection (Task 7.3)

**Files Created:**
- `src/analysis/poseDetector.ts` - Detects body keypoints using TensorFlow MoveNet

**Features:**
- Uses TensorFlow.js MoveNet model for pose detection
- Detects 17 body keypoints per frame (nose, shoulders, elbows, wrists, hips, knees, ankles)
- Confidence scoring for each keypoint
- Low quality video detection (Requirements 2.4)
  - Rejects videos with <70% successful pose detections
  - Rejects videos with average confidence <40%
- Converts keypoints to structured BodyKeypoints format
- Tracks keypoints across frames

**Dependencies Added:**
- `@tensorflow/tfjs-node` - TensorFlow for Node.js
- `@tensorflow-models/pose-detection` - Pre-trained pose detection models
- `canvas` - Canvas implementation for Node.js

### 4. Technical Element Analysis (Task 7.5)

**Files Created:**
- `src/analysis/technicalAnalyzer.ts` - Analyzes ballet technique from pose keypoints

**Features:**
- **Posture Analysis**: Evaluates spine alignment, shoulder level, head position
- **Alignment Analysis**: Checks vertical alignment of body segments
- **Turnout Analysis**: Measures hip/knee/ankle rotation angles
- **Extension Analysis**: Evaluates leg and arm extension quality
- Generates quality scores (0-10) for each technical element
- Attaches timestamps to each observation
- Aggregates observations across all frames

**Scoring Algorithm:**
- Each technical element scored 0-10 based on geometric analysis
- Angles calculated between keypoints using trigonometry
- Deviations from ideal positions reduce scores
- Neutral score (5) returned on errors or insufficient data

### 5. Musicality Analysis (Task 7.7)

**Files Created:**
- `src/analysis/musicalityAnalyzer.ts` - Analyzes timing and rhythm alignment

**Features:**
- **Audio Extraction**: Extracts audio track from video using ffmpeg
- **Beat Detection**: Detects tempo and beat timestamps (placeholder implementation)
- **Tempo Alignment**: Compares movement timing to musical beats
- **Rhythm Accuracy**: Checks consistency of movement intervals
- **Musical Expression**: Evaluates dynamic variation in movements
- Automatic cleanup of temporary audio files

**Dependencies Added:**
- `music-tempo` - Beat detection library (for future enhancement)

**Note**: Current implementation uses placeholder beat detection. In production, this should be enhanced with a more sophisticated beat detection algorithm or external service.

## Analysis Pipeline

The complete video analysis pipeline follows these steps:

1. **Job Queued**: Video upload triggers analysis job creation
2. **Frame Extraction**: Extract frames at 30 FPS, normalize to 1280x720
3. **Frame Sampling**: Analyze every 3rd frame to optimize processing time
4. **Pose Detection**: Detect body keypoints in each sampled frame
5. **Quality Check**: Verify sufficient pose detection success rate
6. **Technical Analysis**: Analyze posture, alignment, turnout, extension for each frame
7. **Musicality Analysis**: Extract audio, detect beats, analyze timing
8. **Score Aggregation**: Calculate average scores for each technical element
9. **Overall Score**: Combine technical and musicality scores
10. **Cleanup**: Remove temporary files (frames, audio)
11. **Status Update**: Mark submission as completed or failed

## Progress Tracking

The job processor reports progress at key milestones:
- 10% - Job started
- 30% - Frames extracted
- 40% - Frames sampled
- 60% - Pose detection complete
- 80% - Technical analysis complete
- 90% - Musicality analysis complete
- 100% - Analysis complete

## Error Handling

The system handles various error conditions:

1. **Frame Extraction Failures**: Invalid video format, corrupted files
2. **Low Quality Video**: Insufficient pose detection confidence
3. **Processing Timeouts**: Jobs exceeding 10 minutes are terminated
4. **Resource Cleanup**: Temporary files cleaned up even on failure
5. **Retry Logic**: Failed jobs automatically retried up to 3 times

## Configuration

New environment variables added to `.env.example`:
- `TEMP_DIR` - Directory for temporary frame storage (default: `./temp`)

## Requirements Satisfied

- ✅ **2.1**: Analyze video for technical elements (posture, alignment, turnout, extension, musicality)
- ✅ **2.2**: Identify specific moments with timestamp references
- ✅ **2.3**: Generate timestamp references for each technical element
- ✅ **2.4**: Handle insufficient video quality with clear error messages
- ✅ **2.5**: Asynchronous processing with status tracking

## Future Enhancements

1. **Beat Detection**: Integrate more sophisticated beat detection library (essentia.js, librosa)
2. **Variation-Specific Analysis**: Compare performance against expected choreography
3. **Performance Optimization**: Parallel frame processing, GPU acceleration
4. **Advanced Pose Tracking**: Use temporal smoothing to improve keypoint tracking
5. **Quality Metrics**: More sophisticated video quality assessment
6. **Caching**: Cache pose detection results for reprocessing

## Testing Notes

The optional property-based test tasks (7.4, 7.6, 7.8) were not implemented as they are marked optional in the task list. These can be implemented separately to validate:
- Low quality video handling (Property 7)
- Complete technical analysis (Property 5)
- Timestamped observations (Property 6)
- Variation-aware analysis (Property 25)

## Dependencies Summary

New packages installed:
- `fluent-ffmpeg` - Video frame extraction
- `@types/fluent-ffmpeg` - TypeScript types
- `@tensorflow/tfjs-node` - TensorFlow runtime
- `@tensorflow-models/pose-detection` - Pose detection models
- `canvas` - Canvas for image processing
- `music-tempo` - Beat detection (for future use)

## Files Modified

- `src/api/submissionRoutes.ts` - Added job queueing after upload
- `src/index.ts` - Initialize video processor on startup
- `.env.example` - Added TEMP_DIR configuration

## Files Created

- `src/services/videoAnalysisService.ts`
- `src/analysis/videoProcessor.ts`
- `src/analysis/frameExtractor.ts`
- `src/analysis/poseDetector.ts`
- `src/analysis/technicalAnalyzer.ts`
- `src/analysis/musicalityAnalyzer.ts`
