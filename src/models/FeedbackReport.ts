/**
 * FeedbackReport model and validation
 * Represents generated feedback for a submission
 */

export type TechnicalCategory = 
  | 'posture' 
  | 'alignment' 
  | 'turnout' 
  | 'extension' 
  | 'musicality' 
  | 'artistry';

export interface CategoryScore {
  category: TechnicalCategory;
  score: number; // 0-10
  comments: string;
}

export interface FeedbackItem {
  description: string;
  timestamp: number; // seconds into video
  category: string;
  suggestion?: string; // for growth areas
}

export interface FeedbackReport {
  id: string;
  submissionId: string;
  overallScore: number; // 0-10
  categoryScores: CategoryScore[];
  strengths: FeedbackItem[];
  growthAreas: FeedbackItem[];
  generatedAt: Date;
}

export interface FeedbackReportCreateInput {
  submissionId: string;
  overallScore: number;
  categoryScores: CategoryScore[];
  strengths: FeedbackItem[];
  growthAreas: FeedbackItem[];
}

export interface FeedbackReportResponse {
  id: string;
  submissionId: string;
  overallScore: number;
  categoryScores: CategoryScore[];
  strengths: FeedbackItem[];
  growthAreas: FeedbackItem[];
  generatedAt: Date;
}

/**
 * Validation functions for FeedbackReport model
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const REQUIRED_CATEGORIES: TechnicalCategory[] = [
  'posture',
  'alignment',
  'turnout',
  'extension',
  'musicality',
  'artistry'
];

/**
 * Validates score is within valid range
 * Requirements: 4.1 - Scores must be 0-10
 */
export function validateScore(score: number): ValidationResult {
  if (typeof score !== 'number') {
    return { valid: false, error: 'Score must be a number' };
  }

  if (isNaN(score)) {
    return { valid: false, error: 'Score cannot be NaN' };
  }

  if (score < 0 || score > 10) {
    return { valid: false, error: 'Score must be between 0 and 10' };
  }

  return { valid: true };
}

/**
 * Validates category score object
 * Requirements: 4.1, 4.2 - Category scores validation
 */
export function validateCategoryScore(categoryScore: CategoryScore): ValidationResult {
  if (!categoryScore || typeof categoryScore !== 'object') {
    return { valid: false, error: 'Category score must be an object' };
  }

  if (!REQUIRED_CATEGORIES.includes(categoryScore.category)) {
    return { 
      valid: false, 
      error: `Invalid category. Must be one of: ${REQUIRED_CATEGORIES.join(', ')}` 
    };
  }

  const scoreValidation = validateScore(categoryScore.score);
  if (!scoreValidation.valid) {
    return scoreValidation;
  }

  if (!categoryScore.comments || typeof categoryScore.comments !== 'string') {
    return { valid: false, error: 'Category comments are required' };
  }

  return { valid: true };
}

/**
 * Validates all required categories are present
 * Requirements: 4.2 - Complete category coverage
 */
export function validateCategoryScores(categoryScores: CategoryScore[]): ValidationResult {
  if (!Array.isArray(categoryScores)) {
    return { valid: false, error: 'Category scores must be an array' };
  }

  // Check all required categories are present
  const presentCategories = categoryScores.map(cs => cs.category);
  const missingCategories = REQUIRED_CATEGORIES.filter(
    cat => !presentCategories.includes(cat)
  );

  if (missingCategories.length > 0) {
    return { 
      valid: false, 
      error: `Missing required categories: ${missingCategories.join(', ')}` 
    };
  }

  // Validate each category score
  for (const categoryScore of categoryScores) {
    const validation = validateCategoryScore(categoryScore);
    if (!validation.valid) {
      return validation;
    }
  }

  return { valid: true };
}

/**
 * Validates feedback item
 */
export function validateFeedbackItem(item: FeedbackItem, requireSuggestion: boolean = false): ValidationResult {
  if (!item || typeof item !== 'object') {
    return { valid: false, error: 'Feedback item must be an object' };
  }

  if (!item.description || typeof item.description !== 'string') {
    return { valid: false, error: 'Feedback item description is required' };
  }

  if (typeof item.timestamp !== 'number' || item.timestamp < 0) {
    return { valid: false, error: 'Feedback item timestamp must be a non-negative number' };
  }

  if (!item.category || typeof item.category !== 'string') {
    return { valid: false, error: 'Feedback item category is required' };
  }

  if (requireSuggestion && (!item.suggestion || typeof item.suggestion !== 'string')) {
    return { valid: false, error: 'Growth area items must include a suggestion' };
  }

  return { valid: true };
}

/**
 * Validates strengths array
 * Requirements: 3.2 - At least 2 strengths required
 */
export function validateStrengths(strengths: FeedbackItem[]): ValidationResult {
  if (!Array.isArray(strengths)) {
    return { valid: false, error: 'Strengths must be an array' };
  }

  if (strengths.length < 2) {
    return { valid: false, error: 'At least 2 strengths are required' };
  }

  for (const strength of strengths) {
    const validation = validateFeedbackItem(strength, false);
    if (!validation.valid) {
      return validation;
    }
  }

  return { valid: true };
}

/**
 * Validates growth areas array
 * Requirements: 3.3 - Growth areas must have actionable suggestions
 */
export function validateGrowthAreas(growthAreas: FeedbackItem[]): ValidationResult {
  if (!Array.isArray(growthAreas)) {
    return { valid: false, error: 'Growth areas must be an array' };
  }

  for (const growthArea of growthAreas) {
    const validation = validateFeedbackItem(growthArea, true);
    if (!validation.valid) {
      return validation;
    }
  }

  return { valid: true };
}

/**
 * Validates overall score matches category scores average
 * Requirements: 4.3 - Overall score is average of category scores
 */
export function validateOverallScore(
  overallScore: number, 
  categoryScores: CategoryScore[]
): ValidationResult {
  const scoreValidation = validateScore(overallScore);
  if (!scoreValidation.valid) {
    return scoreValidation;
  }

  const average = categoryScores.reduce((sum, cs) => sum + cs.score, 0) / categoryScores.length;
  const roundedAverage = Math.round(average * 10) / 10; // Round to 1 decimal

  // Allow small floating point differences
  if (Math.abs(overallScore - roundedAverage) > 0.1) {
    return { 
      valid: false, 
      error: `Overall score (${overallScore}) must equal average of category scores (${roundedAverage})` 
    };
  }

  return { valid: true };
}

/**
 * Validates feedback report creation input
 * Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3
 */
export function validateFeedbackReportInput(input: FeedbackReportCreateInput): ValidationResult {
  if (!input.submissionId || typeof input.submissionId !== 'string') {
    return { valid: false, error: 'Submission ID is required' };
  }

  const categoryScoresValidation = validateCategoryScores(input.categoryScores);
  if (!categoryScoresValidation.valid) {
    return categoryScoresValidation;
  }

  const overallScoreValidation = validateOverallScore(input.overallScore, input.categoryScores);
  if (!overallScoreValidation.valid) {
    return overallScoreValidation;
  }

  const strengthsValidation = validateStrengths(input.strengths);
  if (!strengthsValidation.valid) {
    return strengthsValidation;
  }

  const growthAreasValidation = validateGrowthAreas(input.growthAreas);
  if (!growthAreasValidation.valid) {
    return growthAreasValidation;
  }

  return { valid: true };
}

/**
 * Converts FeedbackReport to FeedbackReportResponse
 */
export function toFeedbackReportResponse(report: FeedbackReport): FeedbackReportResponse {
  return {
    id: report.id,
    submissionId: report.submissionId,
    overallScore: report.overallScore,
    categoryScores: report.categoryScores,
    strengths: report.strengths,
    growthAreas: report.growthAreas,
    generatedAt: report.generatedAt
  };
}
