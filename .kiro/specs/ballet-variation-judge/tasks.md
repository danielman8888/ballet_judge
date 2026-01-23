# Implementation Plan: Ballet Variation Judge

## Overview

This implementation plan breaks down the Ballet Variation Judge system into incremental coding tasks. The approach follows a bottom-up strategy, starting with core data models and authentication, then building the video processing pipeline, and finally implementing the frontend interface. Each task builds on previous work to ensure continuous integration and early validation.

## Tasks

- [x] 1. Set up project structure and dependencies
  - Initialize Node.js/TypeScript project with Express
  - Set up PostgreSQL database with connection pooling
  - Configure Redis for job queue
  - Install core dependencies: express, pg, bcrypt, jsonwebtoken, bull, fast-check, jest
  - Create directory structure: src/{api, models, services, analysis, tests}
  - Set up TypeScript configuration with strict mode
  - Configure Jest for unit and property-based testing
  - _Requirements: All (foundational)_

- [x] 2. Implement database schema and models
  - [x] 2.1 Create database migration scripts
    - Write SQL migrations for users, variations, submissions, feedback_reports, share_links tables
    - Include indexes for performance optimization
    - Set up foreign key constraints and cascading deletes
    - _Requirements: 8.1, 8.5, 1.3, 3.5, 5.1, 6.1, 7.2_
  
  - [ ]* 2.2 Write property test for database schema
    - **Property 3: Successful submission response - unique ID generation**
    - **Validates: Requirements 1.3**
  
  - [x] 2.3 Implement TypeScript data models and interfaces
    - Create User, Submission, FeedbackReport, Variation, ShareLink interfaces
    - Implement validation functions for each model
    - _Requirements: 1.1, 1.2, 4.1, 4.2, 8.2_
  
  - [ ]* 2.4 Write property tests for data validation
    - **Property 1: Valid video format acceptance**
    - **Property 2: File size validation**
    - **Property 14: Category score range**
    - **Property 31: Registration validation**
    - **Validates: Requirements 1.1, 1.2, 4.1, 8.2**

- [x] 3. Implement authentication service
  - [x] 3.1 Create user registration endpoint
    - Implement POST /api/auth/register with email/password validation
    - Hash passwords with bcrypt (cost factor 12)
    - Store user in database
    - _Requirements: 8.1, 8.2_
  
  - [ ]* 3.2 Write property tests for registration
    - **Property 31: Registration validation**
    - **Validates: Requirements 8.2**
  
  - [x] 3.3 Create login endpoint with JWT token generation
    - Implement POST /api/auth/login
    - Verify credentials against database
    - Generate JWT token with 24-hour expiration
    - _Requirements: 8.3_
  
  - [ ]* 3.4 Write property tests for authentication
    - **Property 32: Authentication session establishment**
    - **Validates: Requirements 8.3**
  
  - [x] 3.5 Implement password reset flow
    - Create POST /api/auth/reset-password endpoint
    - Generate secure reset tokens
    - Send reset email (mock for now)
    - _Requirements: 8.4_
  
  - [ ]* 3.6 Write property test for password reset
    - **Property 33: Password reset flow**
    - **Validates: Requirements 8.4**
  
  - [x] 3.7 Create authentication middleware
    - Implement JWT verification middleware
    - Add authorization checks for protected routes
    - _Requirements: 8.1, 8.5_
  
  - [ ]* 3.8 Write property test for data isolation
    - **Property 34: Data isolation**
    - **Validates: Requirements 8.5**

- [x] 4. Checkpoint - Ensure authentication tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement variation library
  - [x] 5.1 Create variations table seed data
    - Add 10-15 common ballet variations with technical requirements
    - Include variations like: Black Swan, Kitri, Gamzatti, Lilac Fairy, etc.
    - _Requirements: 6.1_
  
  - [x] 5.2 Implement GET /api/variations endpoint
    - Return list of all variations with metadata
    - _Requirements: 6.1, 6.3_
  
  - [ ]* 5.3 Write property test for variation data retrieval
    - **Property 24: Variation data retrieval**
    - **Validates: Requirements 6.3**
  
  - [ ]* 5.4 Write unit tests for variation endpoints
    - Test retrieval of variation list
    - Test retrieval of specific variation by ID
    - Test handling of invalid variation ID
    - _Requirements: 6.1, 6.3_

- [x] 6. Implement video upload and storage
  - [x] 6.1 Set up file storage service
    - Configure AWS S3 client or local storage for development
    - Implement upload function with unique filename generation
    - _Requirements: 1.3_
  
  - [x] 6.2 Create POST /api/submissions endpoint
    - Accept multipart/form-data with video file and variation ID
    - Validate file format (MP4, MOV, AVI)
    - Validate file size (< 500MB)
    - Store video in storage service
    - Create submission record in database with 'pending' status
    - Return submission ID
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 6.2, 8.1_
  
  - [ ]* 6.3 Write property tests for video upload
    - **Property 1: Valid video format acceptance**
    - **Property 2: File size validation**
    - **Property 3: Successful submission response**
    - **Property 4: Invalid file rejection**
    - **Property 23: Variation selection requirement**
    - **Property 30: Authentication requirement**
    - **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 6.2, 8.1**
  
  - [x] 6.4 Implement GET /api/submissions/:id/status endpoint
    - Return current status of submission (pending, processing, completed, failed)
    - _Requirements: 1.5, 2.5_
  
  - [ ]* 6.5 Write unit tests for submission endpoints
    - Test successful upload with valid video
    - Test rejection of invalid format
    - Test rejection of oversized file
    - Test status retrieval
    - _Requirements: 1.1, 1.2, 1.4_

- [x] 7. Implement video analysis engine
  - [x] 7.1 Set up video processing job queue
    - Configure Bull queue with Redis
    - Create job processor for video analysis
    - Implement job status tracking
    - _Requirements: 2.5_
  
  - [x] 7.2 Implement video frame extraction
    - Use ffmpeg or similar to extract frames at 30fps
    - Normalize frame resolution
    - _Requirements: 2.1_
  
  - [x] 7.3 Implement pose detection using MediaPipe or OpenPose
    - Detect body keypoints in each frame
    - Track keypoints across frames
    - Handle cases where pose detection fails (low quality video)
    - _Requirements: 2.1, 2.4_
  
  - [ ]* 7.4 Write property test for low quality handling
    - **Property 7: Low quality video handling**
    - **Validates: Requirements 2.4**
  
  - [x] 7.5 Implement technical element analysis
    - Analyze posture from spine and shoulder keypoints
    - Analyze alignment from vertical body segments
    - Analyze turnout from hip/knee/ankle angles
    - Analyze extension from leg angles
    - Generate quality scores (0-10) for each observation
    - Attach timestamps to each observation
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [ ]* 7.6 Write property tests for analysis completeness
    - **Property 5: Complete technical analysis**
    - **Property 6: Timestamped observations**
    - **Property 25: Variation-aware analysis**
    - **Validates: Requirements 2.1, 2.2, 2.3, 6.5**
  
  - [x] 7.7 Implement musicality analysis
    - Extract audio from video
    - Detect beats and tempo
    - Compare movement timing to musical beats
    - Generate musicality scores
    - _Requirements: 2.1_
  
  - [ ]* 7.8 Write unit tests for analysis components
    - Test pose detection on sample frames
    - Test technical scoring logic with known keypoints
    - Test timestamp generation
    - _Requirements: 2.1, 2.2_

- [x] 8. Checkpoint - Ensure analysis tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement feedback generation
  - [x] 9.1 Create feedback generator service
    - Implement category score calculation from observations
    - Implement overall score calculation as average of categories
    - Identify top 2-3 strengths (scores >= 7)
    - Identify growth areas (scores < 6)
    - Generate actionable suggestions for each growth area
    - Attach timestamps to feedback items
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.5_
  
  - [ ]* 9.2 Write property tests for feedback generation
    - **Property 9: Report structure completeness**
    - **Property 10: Minimum strengths requirement**
    - **Property 11: Growth area actionability**
    - **Property 12: Feedback timestamp linkage**
    - **Property 15: Complete category coverage**
    - **Property 16: Overall score calculation**
    - **Property 17: Low score recommendations**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 4.2, 4.3, 4.5**
  
  - [x] 9.3 Integrate feedback generation into analysis pipeline
    - Update job processor to call feedback generator after analysis
    - Store feedback report in database
    - Update submission status to 'completed'
    - _Requirements: 2.5, 3.5_
  
  - [ ]* 9.4 Write property test for analysis to report flow
    - **Property 8: Analysis to report generation**
    - **Validates: Requirements 2.5**
  
  - [ ]* 9.5 Write unit tests for feedback generator
    - Test strength identification with high scores
    - Test growth area identification with low scores
    - Test suggestion generation for each category
    - Test overall score calculation with known category scores
    - _Requirements: 3.2, 3.3, 4.3, 4.5_

- [x] 10. Implement report retrieval endpoints
  - [x] 10.1 Create GET /api/reports/:submissionId endpoint
    - Retrieve feedback report from database
    - Verify user owns the submission (authorization)
    - Return complete report with all scores and feedback
    - _Requirements: 3.5, 8.5_
  
  - [ ]* 10.2 Write property tests for report access
    - **Property 13: Report accessibility**
    - **Property 34: Data isolation (for reports)**
    - **Validates: Requirements 3.5, 8.5**
  
  - [x] 10.3 Create GET /api/users/:userId/submissions endpoint
    - Return chronological list of all user submissions
    - Include submission date, variation name, overall score
    - Order by submission date (newest first)
    - _Requirements: 5.1, 5.2_
  
  - [ ]* 10.4 Write property tests for submission history
    - **Property 18: Chronological history maintenance**
    - **Property 19: History entry completeness**
    - **Property 20: Historical report retrieval**
    - **Validates: Requirements 5.1, 5.2, 5.3**
  
  - [ ]* 10.5 Write unit tests for report endpoints
    - Test report retrieval with valid ID
    - Test 404 for invalid report ID
    - Test authorization (user can't access other user's reports)
    - Test history retrieval with multiple submissions
    - _Requirements: 3.5, 5.1, 5.2, 8.5_

- [x] 11. Implement progress tracking features
  - [x] 11.1 Create GET /api/submissions/trends endpoint
    - Accept variation ID as query parameter
    - Calculate score trends across multiple submissions of same variation
    - Return trend data (dates and scores)
    - _Requirements: 5.4_
  
  - [ ]* 11.2 Write property test for trend calculation
    - **Property 21: Score trend calculation**
    - **Validates: Requirements 5.4**
  
  - [x] 11.3 Create GET /api/reports/compare endpoint
    - Accept two submission IDs as query parameters
    - Retrieve both reports
    - Generate comparison data structure
    - _Requirements: 5.5_
  
  - [ ]* 11.4 Write property test for report comparison
    - **Property 22: Report comparison capability**
    - **Validates: Requirements 5.5**
  
  - [ ]* 11.5 Write unit tests for progress tracking
    - Test trend calculation with multiple submissions
    - Test comparison with two valid reports
    - Test error handling for invalid IDs
    - _Requirements: 5.4, 5.5_

- [x] 12. Implement report sharing functionality
  - [x] 12.1 Create POST /api/reports/:submissionId/share endpoint
    - Generate unique secure token
    - Create share link with 30-day expiration
    - Store in share_links table
    - Return shareable URL
    - _Requirements: 7.1, 7.2_
  
  - [ ]* 12.2 Write property test for share link generation
    - **Property 26: Share link properties**
    - **Validates: Requirements 7.2**
  
  - [x] 12.3 Create GET /api/share/:token endpoint
    - Verify token is valid and not expired
    - Verify link is not revoked
    - Return report in read-only format (no authentication required)
    - _Requirements: 7.3_
  
  - [ ]* 12.4 Write property test for shared link access
    - **Property 27: Shared link access control**
    - **Validates: Requirements 7.3**
  
  - [x] 12.5 Create DELETE /api/reports/share/:linkId endpoint
    - Verify user owns the report
    - Mark link as revoked
    - _Requirements: 7.4_
  
  - [ ]* 12.6 Write property test for link revocation
    - **Property 28: Link revocation capability**
    - **Validates: Requirements 7.4**
  
  - [ ]* 12.7 Write unit tests for sharing functionality
    - Test share link generation
    - Test access via valid link
    - Test rejection of expired link
    - Test rejection of revoked link
    - Test link revocation
    - _Requirements: 7.2, 7.3, 7.4_

- [ ] 13. Implement PDF generation
  - [ ] 13.1 Set up PDF generation library (e.g., pdfkit or puppeteer)
    - Install and configure PDF generation dependencies
    - _Requirements: 7.5_
  
  - [ ] 13.2 Create GET /api/reports/:submissionId/pdf endpoint
    - Retrieve feedback report
    - Generate PDF with professional formatting
    - Include all scores, comments, and timestamps
    - Return PDF as downloadable file
    - _Requirements: 7.1, 7.5_
  
  - [ ]* 13.3 Write property test for PDF completeness
    - **Property 29: PDF content completeness**
    - **Validates: Requirements 7.5**
  
  - [ ]* 13.4 Write unit tests for PDF generation
    - Test PDF generation with sample report
    - Verify PDF contains all required elements
    - _Requirements: 7.5_

- [ ] 14. Checkpoint - Ensure all backend tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 15. Implement frontend authentication UI
  - [ ] 15.1 Create registration page component
    - Form with email and password fields
    - Client-side validation for email format and password length
    - Call POST /api/auth/register
    - Display success/error messages
    - _Requirements: 8.1, 8.2_
  
  - [ ] 15.2 Create login page component
    - Form with email and password fields
    - Call POST /api/auth/login
    - Store JWT token in localStorage
    - Redirect to dashboard on success
    - _Requirements: 8.3_
  
  - [ ] 15.3 Create password reset flow
    - Password reset request form
    - Call POST /api/auth/reset-password
    - Display confirmation message
    - _Requirements: 8.4_
  
  - [ ] 15.4 Implement authentication context and protected routes
    - Create React context for auth state
    - Implement route guards for protected pages
    - Add token to API request headers
    - _Requirements: 8.1, 8.5_

- [ ] 16. Implement video upload UI
  - [ ] 16.1 Create video upload component
    - Drag-and-drop file upload interface
    - File format and size validation
    - Upload progress indicator
    - Call POST /api/submissions
    - _Requirements: 1.1, 1.2, 1.3, 1.5_
  
  - [ ] 16.2 Create variation selector component
    - Dropdown or searchable list of variations
    - Fetch variations from GET /api/variations
    - Display variation details (composer, ballet, technical elements)
    - Option for "Custom Variation"
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  
  - [ ] 16.3 Create submission status polling
    - Poll GET /api/submissions/:id/status every 5 seconds
    - Display processing status to user
    - Redirect to report when completed
    - Display error message if failed
    - _Requirements: 1.5, 2.5_

- [ ] 17. Implement report viewer UI
  - [ ] 17.1 Create report display component
    - Fetch report from GET /api/reports/:submissionId
    - Display overall score prominently
    - Display category scores in organized layout
    - List strengths with descriptions
    - List growth areas with suggestions
    - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [ ] 17.2 Implement video playback with timestamp navigation
    - Embed video player
    - Make feedback timestamps clickable
    - Jump to timestamp in video when clicked
    - _Requirements: 3.4_
  
  - [ ] 17.3 Add share and download buttons
    - Share button calls POST /api/reports/:submissionId/share
    - Display shareable link with copy button
    - Download button calls GET /api/reports/:submissionId/pdf
    - _Requirements: 7.1, 7.2, 7.5_

- [ ] 18. Implement progress tracking UI
  - [ ] 18.1 Create submission history dashboard
    - Fetch history from GET /api/users/:userId/submissions
    - Display list of submissions with dates, variations, and scores
    - Make entries clickable to view full report
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [ ] 18.2 Create score trend visualization
    - Fetch trend data from GET /api/submissions/trends
    - Display line chart showing score progression over time
    - Filter by variation
    - _Requirements: 5.4_
  
  - [ ] 18.3 Create report comparison view
    - Allow selection of two reports
    - Call GET /api/reports/compare
    - Display side-by-side comparison of scores and feedback
    - Highlight improvements and regressions
    - _Requirements: 5.5_

- [ ] 19. Final integration and testing
  - [ ] 19.1 Run complete end-to-end test suite
    - Test full submission flow from upload to report viewing
    - Test sharing flow
    - Test progress tracking features
    - _Requirements: All_
  
  - [ ]* 19.2 Run all property-based tests
    - Execute all 34 property tests
    - Verify 100+ iterations per test
    - _Requirements: All_
  
  - [ ] 19.3 Fix any remaining issues
    - Address test failures
    - Fix integration bugs
    - Improve error handling
    - _Requirements: All_

- [ ] 20. Final checkpoint - Complete system validation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties across all inputs
- Unit tests validate specific examples and edge cases
- The implementation follows a bottom-up approach: data layer → business logic → API → UI
- Video analysis is the most complex component and may require iteration
- Consider using mock analysis results initially to develop other features in parallel
