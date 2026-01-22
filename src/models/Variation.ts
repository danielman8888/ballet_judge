/**
 * Variation model and validation
 * Represents a ballet variation in the library
 */

export interface Variation {
  id: string;
  name: string;
  composer: string | null;
  ballet: string | null;
  technicalElements: string[];
  expectedDuration: number | null; // in seconds
  createdAt: Date;
}

export interface VariationCreateInput {
  name: string;
  composer?: string;
  ballet?: string;
  technicalElements: string[];
  expectedDuration?: number;
}

export interface VariationResponse {
  id: string;
  name: string;
  composer: string | null;
  ballet: string | null;
  technicalElements: string[];
  expectedDuration: number | null;
}

/**
 * Validation functions for Variation model
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates variation name
 */
export function validateVariationName(name: string): ValidationResult {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: 'Variation name is required' };
  }

  if (name.trim().length === 0) {
    return { valid: false, error: 'Variation name cannot be empty' };
  }

  if (name.length > 255) {
    return { valid: false, error: 'Variation name must be less than 255 characters' };
  }

  return { valid: true };
}

/**
 * Validates technical elements array
 */
export function validateTechnicalElements(elements: string[]): ValidationResult {
  if (!Array.isArray(elements)) {
    return { valid: false, error: 'Technical elements must be an array' };
  }

  if (elements.length === 0) {
    return { valid: false, error: 'At least one technical element is required' };
  }

  for (const element of elements) {
    if (typeof element !== 'string' || element.trim().length === 0) {
      return { valid: false, error: 'All technical elements must be non-empty strings' };
    }
  }

  return { valid: true };
}

/**
 * Validates expected duration
 */
export function validateExpectedDuration(duration: number | null | undefined): ValidationResult {
  if (duration === null || duration === undefined) {
    return { valid: true }; // Duration is optional
  }

  if (typeof duration !== 'number') {
    return { valid: false, error: 'Expected duration must be a number' };
  }

  if (duration <= 0) {
    return { valid: false, error: 'Expected duration must be positive' };
  }

  return { valid: true };
}

/**
 * Validates variation creation input
 */
export function validateVariationInput(input: VariationCreateInput): ValidationResult {
  const nameValidation = validateVariationName(input.name);
  if (!nameValidation.valid) {
    return nameValidation;
  }

  const elementsValidation = validateTechnicalElements(input.technicalElements);
  if (!elementsValidation.valid) {
    return elementsValidation;
  }

  const durationValidation = validateExpectedDuration(input.expectedDuration);
  if (!durationValidation.valid) {
    return durationValidation;
  }

  return { valid: true };
}

/**
 * Converts Variation to VariationResponse
 */
export function toVariationResponse(variation: Variation): VariationResponse {
  return {
    id: variation.id,
    name: variation.name,
    composer: variation.composer,
    ballet: variation.ballet,
    technicalElements: variation.technicalElements,
    expectedDuration: variation.expectedDuration
  };
}
