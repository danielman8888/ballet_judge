# Design Document: Ballet Variation Judge

## Overview

The Ballet Variation Judge system is a web-based application that provides automated feedback on ballet student performances. Students upload videos of their variation performances, and the system analyzes technical elements to generate structured feedback reports highlighting strengths and areas for growth.

The system architecture follows a client-server model with three main layers:
1. **Frontend**: Web interface for video upload, report viewing, and progress tracking
2. **Backend API**: RESTful service handling authentication, video processing orchestration, and data management
3. **Analysis Engine**: Video processing pipeline that analyzes ballet technique and generates feedback

## Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WebApp[Web Application]
    end
    
    subgraph "API Layer"
        API[REST API Server]
        Auth[Authentication Service]
        Storage[File Storage Service]
    end
    
    subgraph "Processing Layer"
        Queue[Job Queue]
        Analyzer[Video Analysis Engine]
        Feedback[Feedback Generator]
    end
    
    subgraph "Data Layer"
        DB[(Database)]
        VideoStore[(Video Storage)]
    end
    
    WebApp -->|HTTPS| API
    API --> Auth
    API --> Storage
    API --> Queue
    Queue --> Analyzer
    Analyzer --> Feedback
    Feedback --> DB
    Storage --> VideoStore
    API --> DB
```

### Technology Stack

- **Frontend**: React with TypeScript for type safety and component reusability
- **Backend**: Node.js with Express for the REST API
- **Database**: PostgreSQL for relational data (users, submissions, reports)
- **Video Storage**: AWS S3 or similar object storage for video files
- **Job Queue**: Redis with Bull for asynchronous video processing
- **Video Analysis**: OpenCV or MediaPipe for pose detection and movement analysis
- **Authentication**: JWT tokens with bcrypt for password hashing

## Components and Interfaces

### 1. Web Application (Frontend)

**Responsibilities:**
- User authentication UI (login, registration, password reset)
- Video upload interface with drag-and-drop support
- Variation selection from library
- Feedback report display with video playback and timestamps
- Progress tracking dashboard with score trends
- Report sharing and PDF download

**Key Components:**
- `AuthenticationModule`: Handles login/registration flows
- `VideoUploadComponent`: Manages file selection, validation, and upload progress
- `ReportViewerComponent`: Displays feedback with synchronized video playback
- `ProgressDashboard`: Shows historical scores and trends
- `VariationSelector`: Dropdown/search interface for variation library

**API Interface:**
```typescript
interface FrontendAPI {
  // Authentication
  login(email: string, password: string): Promise<AuthToken>
  register(email: string, password: string): Promise<User>
  resetPassword(email: string): Promise<void>
  
  // Submissions
  uploadVideo(file: File, variationId: string): Promise<SubmissionId>
  getSubmissionStatus(submissionId: string): Promise<SubmissionStatus>
  
  // Reports
  getReport(submissionId: string): Promise<FeedbackReport>
  getReportHistory(userId: string): Promise<FeedbackReport[]>
  generateShareLink(submissionId: string): Promise<ShareLink>
  downloadReportPDF(submissionId: string): Promise<Blob>
  
  // Variations
  getVariationLibrary(): Promise<Variation[]>
}
```

### 2. REST API Server (Backend)

**Responsibilities:**
- Request authentication and authorization
- Input validation and sanitization
- Video file upload handling with size limits
- Job queue management for video processing
- Database operations for users, submissions, and reports
- Secure file storage operations

**Key Endpoints:**
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/reset-password

POST   /api/submissions
GET    /api/submissions/:id
GET    /api/submissions/:id/status
GET    /api/users/:userId/submissions

GET    /api/reports/:submissionId
GET    /api/reports/:submissionId/pdf
POST   /api/reports/:submissionId/share
DELETE /api/reports/share/:linkId

GET    /api/variations
GET    /api/variations/:id
```

**Data Models:**
```typescript
interface User {
  id: string
  email: string
  passwordHash: string
  createdAt: Date
}

interface Submission {
  id: string
  userId: string
  variationId: string
  videoUrl: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  submittedAt: Date
  completedAt?: Date
}

interface FeedbackReport {
  id: string
  submissionId: string
  overallScore: number
  categoryScores: CategoryScore[]
  strengths: FeedbackItem[]
  growthAreas: FeedbackItem[]
  generatedAt: Date
}

interface CategoryScore {
  category: 'posture' | 'alignment' | 'turnout' | 'extension' | 'musicality' | 'artistry'
  score: number  // 0-10
  comments: string
}

interface FeedbackItem {
  description: string
  timestamp: number  // seconds into video
  category: string
  suggestion?: string  // for growth areas
}

interface Variation {
  id: string
  name: string
  composer: string
  ballet: string
  technicalElements: string[]
  expectedDuration: number  // seconds
}

interface ShareLink {
  id: string
  submissionId: string
  url: string
  expiresAt: Date
  createdAt: Date
  revokedAt?: Date
}
```

### 3. Video Analysis Engine

**Responsibilities:**
- Extract frames from uploaded video
- Detect human pose and body keypoints using computer vision
- Track movement across frames
- Analyze technical elements (posture, alignment, turnout, extension)
- Detect musical timing and rhythm alignment
- Generate timestamped observations

**Analysis Pipeline:**
```typescript
interface AnalysisEngine {
  analyzeVideo(videoPath: string, variation: Variation): Promise<AnalysisResult>
}

interface AnalysisResult {
  technicalObservations: TechnicalObservation[]
  musicality: MusicAnalysis
  overallQuality: number
}

interface TechnicalObservation {
  timestamp: number
  element: string
  quality: number  // 0-10
  notes: string
  keypoints?: BodyKeypoints
}

interface BodyKeypoints {
  head: Point
  shoulders: Point[]
  hips: Point[]
  knees: Point[]
  ankles: Point[]
  arms: Point[]
}

interface MusicAnalysis {
  tempoAlignment: number  // 0-10
  rhythmAccuracy: number  // 0-10
  musicalExpression: number  // 0-10
}
```

**Analysis Steps:**
1. **Video Preprocessing**: Extract frames at 30fps, normalize resolution
2. **Pose Detection**: Use MediaPipe or OpenPose to detect body keypoints in each frame
3. **Movement Tracking**: Track keypoint positions across frames to analyze movement quality
4. **Technical Evaluation**:
   - **Posture**: Analyze spine alignment, head position, shoulder placement
   - **Turnout**: Measure hip, knee, and ankle rotation angles
   - **Extension**: Calculate leg and arm extension angles and lines
   - **Alignment**: Check vertical alignment of body segments
5. **Musicality Analysis**: Extract audio, detect beats, compare movement timing to music
6. **Scoring**: Aggregate frame-level observations into category scores

### 4. Feedback Generator

**Responsibilities:**
- Convert technical observations into human-readable feedback
- Identify top strengths (highest-scoring elements)
- Identify growth areas (lowest-scoring elements)
- Generate actionable improvement suggestions
- Create timestamped feedback items
- Calculate category and overall scores

**Feedback Generation Logic:**
```typescript
interface FeedbackGenerator {
  generateReport(analysis: AnalysisResult, variation: Variation): FeedbackReport
}

// Scoring rules
function calculateCategoryScore(observations: TechnicalObservation[], category: string): number {
  const categoryObs = observations.filter(obs => obs.element === category)
  if (categoryObs.length === 0) return 5  // neutral score if no data
  
  const avgQuality = categoryObs.reduce((sum, obs) => sum + obs.quality, 0) / categoryObs.length
  return Math.round(avgQuality * 10) / 10  // round to 1 decimal
}

function identifyStrengths(categoryScores: CategoryScore[]): FeedbackItem[] {
  // Select top 2-3 categories with scores >= 7
  return categoryScores
    .filter(cs => cs.score >= 7)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(cs => ({
      description: `Strong ${cs.category}: ${cs.comments}`,
      category: cs.category,
      timestamp: 0  // will be populated with specific example
    }))
}

function identifyGrowthAreas(categoryScores: CategoryScore[]): FeedbackItem[] {
  // Select categories with scores < 6
  return categoryScores
    .filter(cs => cs.score < 6)
    .sort((a, b) => a.score - b.score)
    .map(cs => ({
      description: `${cs.category} needs attention: ${cs.comments}`,
      category: cs.category,
      suggestion: generateSuggestion(cs.category, cs.score),
      timestamp: 0  // will be populated with specific example
    }))
}

function generateSuggestion(category: string, score: number): string {
  // Lookup table of improvement suggestions per category
  const suggestions = {
    posture: "Focus on lengthening through the spine and maintaining lifted shoulders",
    alignment: "Practice exercises at the barre to develop vertical alignment awareness",
    turnout: "Work on hip flexibility and rotation from the hip joint, not the knees",
    extension: "Strengthen supporting leg and work on flexibility for higher extensions",
    musicality: "Count the music out loud during practice to internalize the rhythm",
    artistry: "Watch professional performances and practice expressing emotion through movement"
  }
  return suggestions[category] || "Continue practicing this element with attention to detail"
}
```

### 5. Authentication Service

**Responsibilities:**
- User registration with email validation
- Password hashing and verification
- JWT token generation and validation
- Password reset flow with email verification
- Session management

**Security Measures:**
- Passwords hashed with bcrypt (cost factor 12)
- JWT tokens with 24-hour expiration
- Refresh tokens for extended sessions
- Rate limiting on authentication endpoints
- Email verification for password resets

## Data Models

### Database Schema

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Variations library
CREATE TABLE variations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  composer VARCHAR(255),
  ballet VARCHAR(255),
  technical_elements TEXT[],
  expected_duration INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Submissions
CREATE TABLE submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  variation_id UUID REFERENCES variations(id),
  video_url TEXT NOT NULL,
  status VARCHAR(50) NOT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  error_message TEXT
);

-- Feedback reports
CREATE TABLE feedback_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES submissions(id) ON DELETE CASCADE,
  overall_score DECIMAL(3,1),
  category_scores JSONB NOT NULL,
  strengths JSONB NOT NULL,
  growth_areas JSONB NOT NULL,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Share links
CREATE TABLE share_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES submissions(id) ON DELETE CASCADE,
  url_token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  revoked_at TIMESTAMP
);

-- Indexes
CREATE INDEX idx_submissions_user_id ON submissions(user_id);
CREATE INDEX idx_submissions_status ON submissions(status);
CREATE INDEX idx_feedback_reports_submission_id ON feedback_reports(submission_id);
CREATE INDEX idx_share_links_url_token ON share_links(url_token);
CREATE INDEX idx_share_links_expires_at ON share_links(expires_at);
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid video format acceptance
*For any* uploaded file, the system should accept it if and only if its format is MP4, MOV, or AVI.
**Validates: Requirements 1.1**

### Property 2: File size validation
*For any* uploaded video file, the system should accept it if and only if its size is under 500MB.
**Validates: Requirements 1.2**

### Property 3: Successful submission response
*For any* valid video submission, the system should store the video securely, generate a unique submission identifier, and return a confirmation with that identifier.
**Validates: Requirements 1.3, 1.5**

### Property 4: Invalid file rejection
*For any* corrupted or invalid video file, the system should reject the submission and return a clear error message.
**Validates: Requirements 1.4**

### Property 5: Complete technical analysis
*For any* submitted performance video, the analysis result should contain observations for all required technical elements: posture, alignment, turnout, extension, and musicality.
**Validates: Requirements 2.1**

### Property 6: Timestamped observations
*For any* technical observation in an analysis result, it should include a valid timestamp (in seconds) indicating when in the video that element was observed.
**Validates: Requirements 2.2, 2.3**

### Property 7: Low quality video handling
*For any* video with insufficient quality for analysis, the system should reject it with a notification requesting a clearer recording.
**Validates: Requirements 2.4**

### Property 8: Analysis to report generation
*For any* successfully completed video analysis, the system should generate a corresponding feedback report.
**Validates: Requirements 2.5**

### Property 9: Report structure completeness
*For any* generated feedback report, it should contain both a strengths section and a growth areas section.
**Validates: Requirements 3.1**

### Property 10: Minimum strengths requirement
*For any* feedback report, the strengths section should contain at least two positive technical elements with specific examples.
**Validates: Requirements 3.2**

### Property 11: Growth area actionability
*For any* growth area item in a feedback report, it should include both a description of the issue and an actionable suggestion for improvement.
**Validates: Requirements 3.3**

### Property 12: Feedback timestamp linkage
*For any* feedback item (strength or growth area) in a report, it should include a valid video timestamp linking to a specific moment in the performance.
**Validates: Requirements 3.4**

### Property 13: Report accessibility
*For any* completed feedback report, it should be retrievable by the student who submitted the performance.
**Validates: Requirements 3.5**

### Property 14: Category score range
*For any* feedback report, each technical category score should be a number between 0 and 10 (inclusive).
**Validates: Requirements 4.1**

### Property 15: Complete category coverage
*For any* feedback report, it should include scores for all six required categories: posture, alignment, turnout, extension, musicality, and artistry.
**Validates: Requirements 4.2**

### Property 16: Overall score calculation
*For any* feedback report, the overall performance score should equal the arithmetic mean of all category scores.
**Validates: Requirements 4.3**

### Property 17: Low score recommendations
*For any* category in a feedback report with a score below 6, the report should include specific improvement recommendations for that category.
**Validates: Requirements 4.5**

### Property 18: Chronological history maintenance
*For any* student with multiple submissions, retrieving their submission history should return all feedback reports in chronological order (oldest to newest or newest to oldest consistently).
**Validates: Requirements 5.1**

### Property 19: History entry completeness
*For any* entry in a student's submission history, it should include the submission date, variation name, and overall score.
**Validates: Requirements 5.2**

### Property 20: Historical report retrieval
*For any* historical report identifier, the system should retrieve and return the complete feedback report with all original data.
**Validates: Requirements 5.3**

### Property 21: Score trend calculation
*For any* set of multiple submissions of the same variation by a student, the system should calculate and display score trends showing progression over time.
**Validates: Requirements 5.4**

### Property 22: Report comparison capability
*For any* two valid feedback report identifiers belonging to the same student, the system should generate a side-by-side comparison view.
**Validates: Requirements 5.5**

### Property 23: Variation selection requirement
*For any* submission attempt, it should be rejected if no variation (either from library or custom) is specified.
**Validates: Requirements 6.2**

### Property 24: Variation data retrieval
*For any* valid variation identifier from the library, the system should return the associated technical elements and choreography expectations.
**Validates: Requirements 6.3**

### Property 25: Variation-aware analysis
*For any* performance analysis, the system should reference and compare against the expected technical elements of the selected variation.
**Validates: Requirements 6.5**

### Property 26: Share link properties
*For any* generated shareable link, it should be unique, include a secure token, and have an expiration date exactly 30 days from creation.
**Validates: Requirements 7.2**

### Property 27: Shared link access control
*For any* valid (non-expired, non-revoked) share link, accessing it should return the feedback report in read-only mode without requiring authentication.
**Validates: Requirements 7.3**

### Property 28: Link revocation capability
*For any* active share link owned by a student, the student should be able to revoke it, after which the link should no longer provide access to the report.
**Validates: Requirements 7.4**

### Property 29: PDF content completeness
*For any* feedback report downloaded as PDF, the PDF should contain all report elements including all category scores, all feedback comments, and all timestamps.
**Validates: Requirements 7.5**

### Property 30: Authentication requirement
*For any* attempt to submit a performance without valid authentication, the system should reject the request.
**Validates: Requirements 8.1**

### Property 31: Registration validation
*For any* account creation attempt, the system should reject it if the email format is invalid or the password is shorter than 8 characters.
**Validates: Requirements 8.2**

### Property 32: Authentication session establishment
*For any* login attempt with valid credentials, the system should authenticate successfully and return a secure session token.
**Validates: Requirements 8.3**

### Property 33: Password reset flow
*For any* password reset request with a valid registered email, the system should send a password reset verification link to that email.
**Validates: Requirements 8.4**

### Property 34: Data isolation
*For any* authenticated user, querying their submissions and reports should return only their own data, never data belonging to other users.
**Validates: Requirements 8.5**



## Error Handling

The system implements comprehensive error handling across all layers to ensure graceful degradation and clear user feedback.

### Error Categories

**1. Client-Side Validation Errors**
- Invalid file format selection
- File size exceeds limit
- Missing required fields (variation selection)
- Invalid email format during registration
- Weak password during registration

**Response**: Immediate UI feedback with specific error messages before API calls.

**2. Authentication Errors**
- Invalid credentials during login
- Expired session tokens
- Unauthorized access attempts
- Password reset for non-existent email

**Response**: HTTP 401 (Unauthorized) or 403 (Forbidden) with error message. Client redirects to login page.

**3. Video Processing Errors**
- Corrupted video file
- Unsupported codec
- Insufficient video quality for analysis
- Video processing timeout (>10 minutes)
- Analysis engine failure

**Response**: Update submission status to 'failed' with error message. Notify user via email and in-app notification. Allow resubmission.

**4. Resource Not Found Errors**
- Invalid submission ID
- Invalid report ID
- Invalid variation ID
- Expired or revoked share link

**Response**: HTTP 404 (Not Found) with descriptive error message.

**5. Server Errors**
- Database connection failures
- Storage service unavailable
- Job queue failures
- Unexpected exceptions

**Response**: HTTP 500 (Internal Server Error). Log error details for debugging. Return generic error message to user. Implement retry logic for transient failures.

### Error Response Format

All API errors follow a consistent JSON structure:

```json
{
  "error": {
    "code": "VIDEO_TOO_LARGE",
    "message": "Video file size exceeds the 500MB limit",
    "details": {
      "maxSize": 524288000,
      "actualSize": 600000000
    }
  }
}
```

### Retry and Recovery Strategies

**Video Processing Failures**:
- Automatic retry up to 3 times with exponential backoff
- If all retries fail, mark submission as failed and notify user
- User can resubmit the same video or upload a new one

**Transient Service Failures**:
- Database connection: Retry with exponential backoff (max 5 attempts)
- Storage service: Retry with exponential backoff (max 3 attempts)
- Job queue: Dead letter queue for failed jobs, manual review after 24 hours

**Data Consistency**:
- Use database transactions for multi-step operations
- Implement idempotency keys for submission creation
- Periodic cleanup jobs for orphaned records (submissions without reports after 24 hours)

## Testing Strategy

The system employs a dual testing approach combining unit tests for specific scenarios and property-based tests for universal correctness guarantees.

### Property-Based Testing

**Framework**: We will use **fast-check** (for TypeScript/JavaScript) for property-based testing.

**Configuration**:
- Minimum 100 iterations per property test
- Each test tagged with format: `Feature: ballet-variation-judge, Property {N}: {property description}`
- Tests organized by component/module

**Property Test Examples**:

```typescript
// Property 2: File size validation
test('Feature: ballet-variation-judge, Property 2: File size validation', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 1000000000 }), // file size in bytes
      (fileSize) => {
        const result = validateFileSize(fileSize)
        if (fileSize < 500 * 1024 * 1024) {
          expect(result.valid).toBe(true)
        } else {
          expect(result.valid).toBe(false)
          expect(result.error).toBeDefined()
        }
      }
    ),
    { numRuns: 100 }
  )
})

// Property 16: Overall score calculation
test('Feature: ballet-variation-judge, Property 16: Overall score calculation', () => {
  fc.assert(
    fc.property(
      fc.array(fc.float({ min: 0, max: 10 }), { minLength: 6, maxLength: 6 }), // 6 category scores
      (categoryScores) => {
        const report = generateReport({ categoryScores })
        const expectedOverall = categoryScores.reduce((a, b) => a + b, 0) / categoryScores.length
        expect(report.overallScore).toBeCloseTo(expectedOverall, 1)
      }
    ),
    { numRuns: 100 }
  )
})

// Property 34: Data isolation
test('Feature: ballet-variation-judge, Property 34: Data isolation', () => {
  fc.assert(
    fc.property(
      fc.uuid(), // user1 ID
      fc.uuid(), // user2 ID
      fc.array(fc.record({ userId: fc.uuid(), submissionId: fc.uuid() })), // all submissions
      async (user1Id, user2Id, allSubmissions) => {
        fc.pre(user1Id !== user2Id) // ensure different users
        
        // Create submissions for both users
        const user1Submissions = allSubmissions.filter(s => s.userId === user1Id)
        const user2Submissions = allSubmissions.filter(s => s.userId === user2Id)
        
        // Query as user1
        const user1Results = await getSubmissions(user1Id)
        
        // Verify only user1's submissions are returned
        expect(user1Results.every(s => s.userId === user1Id)).toBe(true)
        expect(user1Results.some(s => s.userId === user2Id)).toBe(false)
      }
    ),
    { numRuns: 100 }
  )
})
```

### Unit Testing

**Framework**: Jest for JavaScript/TypeScript

**Coverage Areas**:

**1. Authentication Service**
- Valid login with correct credentials
- Login rejection with incorrect password
- Registration with valid email and password
- Registration rejection with invalid email format
- Registration rejection with short password
- Password reset email sending
- JWT token generation and validation
- Session expiration handling

**2. Video Upload Handler**
- Successful upload of MP4 file
- Successful upload of MOV file
- Rejection of unsupported format (e.g., .txt)
- Rejection of file exceeding 500MB
- Unique submission ID generation
- Storage URL generation

**3. Analysis Engine**
- Pose detection on sample video frames
- Technical element scoring logic
- Timestamp generation for observations
- Handling of low-quality video input
- Musicality analysis with sample audio

**4. Feedback Generator**
- Strength identification from high scores
- Growth area identification from low scores
- Suggestion generation for each category
- Overall score calculation
- Report structure validation

**5. API Endpoints**
- POST /api/submissions with valid data
- POST /api/submissions without authentication (should fail)
- GET /api/reports/:id with valid ID
- GET /api/reports/:id with invalid ID (should 404)
- POST /api/reports/:id/share link generation
- DELETE /api/reports/share/:linkId revocation

**6. Database Operations**
- User creation and retrieval
- Submission creation with foreign key constraints
- Report creation linked to submission
- Share link creation with expiration
- Historical report queries with ordering

### Integration Testing

**End-to-End Flows**:
1. Complete submission flow: Register → Login → Upload video → Wait for processing → View report
2. Share flow: Create report → Generate share link → Access via link (unauthenticated) → Revoke link → Verify access denied
3. Progress tracking: Submit multiple performances → View history → Compare two reports
4. Password reset: Request reset → Receive email → Click link → Set new password → Login with new password

**Test Environment**:
- Separate test database with sample data
- Mock video storage (local filesystem or test S3 bucket)
- Mock email service for verification
- Sample video files for different quality levels

### Performance Testing

**Load Testing Scenarios**:
- Concurrent video uploads (50 simultaneous users)
- Concurrent report retrievals (100 simultaneous requests)
- Database query performance with 10,000+ submissions
- Video processing throughput (videos processed per hour)

**Performance Targets**:
- API response time: < 200ms for GET requests, < 500ms for POST requests
- Video processing: Complete within 5 minutes for 2-minute video
- Report generation: < 10 seconds after analysis completion
- Database queries: < 100ms for single record retrieval, < 500ms for history queries

### Test Data Management

**Generators for Property Tests**:
- Random video metadata (format, size, duration)
- Random user credentials (email, password)
- Random submission data (user ID, variation ID, timestamps)
- Random analysis results (scores, observations, timestamps)
- Random feedback reports (scores, strengths, growth areas)

**Sample Data for Unit Tests**:
- 5-10 sample video files of varying quality
- 3-5 sample variations from the library
- Sample user accounts with known credentials
- Sample analysis results with known scores
- Sample feedback reports with known content

### Continuous Integration

**CI Pipeline**:
1. Run linter and type checker
2. Run unit tests (must pass 100%)
3. Run property-based tests (must pass 100%)
4. Run integration tests
5. Generate coverage report (target: >80% coverage)
6. Build Docker images
7. Deploy to staging environment

**Test Execution**:
- Unit tests: Run on every commit
- Property tests: Run on every commit
- Integration tests: Run on every pull request
- Performance tests: Run nightly on staging environment
