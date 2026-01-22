/**
 * Models index
 * Exports all data models and validation functions
 */

// User model
export {
  User,
  UserCreateInput,
  UserResponse,
  validateEmail,
  validatePassword,
  validateUserRegistration,
  toUserResponse
} from './User';

// Variation model
export {
  Variation,
  VariationCreateInput,
  VariationResponse,
  validateVariationName,
  validateTechnicalElements,
  validateExpectedDuration,
  validateVariationInput,
  toVariationResponse
} from './Variation';

// Submission model
export {
  Submission,
  SubmissionStatus,
  SubmissionCreateInput,
  SubmissionResponse,
  SubmissionStatusResponse,
  validateVideoFormat,
  validateFileSize,
  validateSubmissionStatus,
  validateSubmissionInput,
  toSubmissionResponse,
  toSubmissionStatusResponse
} from './Submission';

// FeedbackReport model
export {
  FeedbackReport,
  TechnicalCategory,
  CategoryScore,
  FeedbackItem,
  FeedbackReportCreateInput,
  FeedbackReportResponse,
  validateScore,
  validateCategoryScore,
  validateCategoryScores,
  validateFeedbackItem,
  validateStrengths,
  validateGrowthAreas,
  validateOverallScore,
  validateFeedbackReportInput,
  toFeedbackReportResponse
} from './FeedbackReport';

// ShareLink model
export {
  ShareLink,
  ShareLinkCreateInput,
  ShareLinkResponse,
  validateUrlToken,
  validateExpirationDate,
  isShareLinkValid,
  validateShareLinkInput,
  generateSecureToken,
  calculateExpirationDate,
  toShareLinkResponse
} from './ShareLink';

// Common validation result type
export { ValidationResult } from './User';
