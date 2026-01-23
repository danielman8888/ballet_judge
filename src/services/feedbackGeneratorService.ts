/**
 * Feedback Generator Service
 * Generates structured feedback reports from analysis results
 * Requirements: 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.5
 */

import { 
  AnalysisResult, 
  TechnicalObservation, 
  MusicAnalysis,
  FeedbackReport,
  CategoryScore,
  FeedbackItem 
} from './videoAnalysisService';

/**
 * Calculate category score from observations
 * Requirements: 4.1 - Assign numerical scores (0-10 scale)
 */
function calculateCategoryScore(
  observations: TechnicalObservation[], 
  category: string
): number {
  const categoryObs = observations.filter(obs => obs.element === category);
  
  if (categoryObs.length === 0) {
    return 5; // Neutral score if no data
  }
  
  const avgQuality = categoryObs.reduce((sum, obs) => sum + obs.quality, 0) / categoryObs.length;
  return Math.round(avgQuality * 10) / 10; // Round to 1 decimal
}

/**
 * Generate category scores for all technical elements
 * Requirements: 4.2 - Evaluate posture, alignment, turnout, extension, musicality, artistry
 */
function generateCategoryScores(
  observations: TechnicalObservation[],
  musicality: MusicAnalysis
): CategoryScore[] {
  const categories: CategoryScore[] = [];
  
  // Technical element categories
  const technicalCategories = ['posture', 'alignment', 'turnout', 'extension'];
  
  for (const category of technicalCategories) {
    const score = calculateCategoryScore(observations, category);
    categories.push({
      category: category as any,
      score,
      comments: generateCategoryComment(category, score)
    });
  }
  
  // Musicality category
  const musicalityScore = (
    musicality.tempoAlignment + 
    musicality.rhythmAccuracy + 
    musicality.musicalExpression
  ) / 3;
  
  categories.push({
    category: 'musicality',
    score: Math.round(musicalityScore * 10) / 10,
    comments: generateCategoryComment('musicality', musicalityScore)
  });
  
  // Artistry category (based on musical expression)
  categories.push({
    category: 'artistry',
    score: Math.round(musicality.musicalExpression * 10) / 10,
    comments: generateCategoryComment('artistry', musicality.musicalExpression)
  });
  
  return categories;
}

/**
 * Generate comment for a category based on score
 */
function generateCategoryComment(category: string, score: number): string {
  const level = score >= 8 ? 'excellent' : score >= 6 ? 'good' : score >= 4 ? 'developing' : 'needs attention';
  
  const comments: Record<string, Record<string, string>> = {
    posture: {
      excellent: 'Excellent posture with lifted spine and proper shoulder placement',
      good: 'Good posture overall with minor adjustments needed',
      developing: 'Posture shows potential but needs more consistency',
      'needs attention': 'Focus on lengthening through the spine and lifting the shoulders'
    },
    alignment: {
      excellent: 'Outstanding vertical alignment throughout the performance',
      good: 'Good alignment with occasional deviations',
      developing: 'Alignment is developing but needs more awareness',
      'needs attention': 'Work on maintaining vertical alignment from shoulders to ankles'
    },
    turnout: {
      excellent: 'Excellent turnout from the hips with proper knee tracking',
      good: 'Good turnout with room for improvement in consistency',
      developing: 'Turnout is developing, focus on rotating from the hips',
      'needs attention': 'Increase hip flexibility and ensure turnout comes from the hip joint'
    },
    extension: {
      excellent: 'Beautiful extension with fully stretched legs and pointed feet',
      good: 'Good extension with potential for more height and stretch',
      developing: 'Extension is developing, work on leg and foot strength',
      'needs attention': 'Focus on strengthening supporting leg and improving flexibility'
    },
    musicality: {
      excellent: 'Exceptional musicality with perfect timing and expression',
      good: 'Good musical awareness with minor timing adjustments needed',
      developing: 'Musical timing is developing, practice counting with the music',
      'needs attention': 'Work on internalizing the rhythm and matching movements to beats'
    },
    artistry: {
      excellent: 'Captivating artistic expression throughout the performance',
      good: 'Good artistic quality with room for more emotional depth',
      developing: 'Artistic expression is emerging, focus on connecting with the music',
      'needs attention': 'Watch professional performances and practice expressing emotion through movement'
    }
  };
  
  return comments[category]?.[level] || `${category} scored ${score}/10`;
}

/**
 * Identify strengths from category scores
 * Requirements: 3.2 - List at least two positive technical elements
 */
function identifyStrengths(
  categoryScores: CategoryScore[],
  observations: TechnicalObservation[]
): FeedbackItem[] {
  // Select top categories with scores >= 7
  const topCategories = categoryScores
    .filter(cs => cs.score >= 7)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  
  // Ensure at least 2 strengths
  if (topCategories.length < 2) {
    // If less than 2 high scores, take top 2 regardless
    const allSorted = [...categoryScores].sort((a, b) => b.score - a.score);
    topCategories.push(...allSorted.slice(topCategories.length, 2));
  }
  
  return topCategories.map(cs => {
    // Find a representative timestamp for this category
    const categoryObs = observations.find(obs => obs.element === cs.category);
    const timestamp = categoryObs?.timestamp || 0;
    
    return {
      description: `Strong ${cs.category}: ${cs.comments}`,
      category: cs.category,
      timestamp
    };
  });
}

/**
 * Identify growth areas from category scores
 * Requirements: 3.3 - List specific technical elements requiring improvement with actionable suggestions
 */
function identifyGrowthAreas(
  categoryScores: CategoryScore[],
  observations: TechnicalObservation[]
): FeedbackItem[] {
  // Select categories with scores < 6
  const lowCategories = categoryScores
    .filter(cs => cs.score < 6)
    .sort((a, b) => a.score - b.score);
  
  return lowCategories.map(cs => {
    // Find a representative timestamp for this category
    const categoryObs = observations.find(obs => obs.element === cs.category);
    const timestamp = categoryObs?.timestamp || 0;
    
    return {
      description: `${cs.category} needs attention: ${cs.comments}`,
      category: cs.category,
      suggestion: generateSuggestion(cs.category, cs.score),
      timestamp
    };
  });
}

/**
 * Generate actionable suggestion for improvement
 * Requirements: 4.5 - Include specific improvement recommendations for scores below 6
 */
function generateSuggestion(category: string, _score: number): string {
  const suggestions: Record<string, string> = {
    posture: 'Practice exercises at the barre focusing on lengthening through the spine. Imagine a string pulling you up from the crown of your head. Work with a mirror to develop awareness of proper shoulder placement.',
    alignment: 'Practice balance exercises to develop awareness of vertical alignment. Stand in first position and check that your shoulders, hips, knees, and ankles are in a straight line. Film yourself to identify where alignment breaks down.',
    turnout: 'Work on hip flexibility through targeted stretches. Practice rotating from the hip joint, not the knees or ankles. Do exercises like clamshells and frog stretches to strengthen hip rotators.',
    extension: 'Strengthen your supporting leg through relevés and balances. Work on flexibility through regular stretching. Practice développés at the barre, focusing on maintaining turnout and alignment as you extend.',
    musicality: 'Count the music out loud during practice to internalize the rhythm. Record yourself dancing and watch it alongside the music to identify timing issues. Practice marking the choreography while clapping the rhythm.',
    artistry: 'Watch professional performances of this variation to understand the character and emotional quality. Practice in front of a mirror, focusing on facial expressions and port de bras. Think about the story you\'re telling through the movement.'
  };
  
  return suggestions[category] || `Continue practicing ${category} with attention to detail and consistency.`;
}

/**
 * Calculate overall score from category scores
 * Requirements: 4.3 - Calculate overall performance score as average of category scores
 */
function calculateOverallScore(categoryScores: CategoryScore[]): number {
  const sum = categoryScores.reduce((total, cs) => total + cs.score, 0);
  const avg = sum / categoryScores.length;
  return Math.round(avg * 10) / 10;
}

/**
 * Generate complete feedback report from analysis result
 * Requirements: 3.1 - Generate Feedback_Report containing strengths and growth areas
 * Requirements: 3.4 - Include video timestamps linking each comment to specific moments
 */
export function generateFeedbackReport(
  analysisResult: AnalysisResult,
  variationName?: string
): FeedbackReport {
  // Generate category scores
  const categoryScores = generateCategoryScores(
    analysisResult.technicalObservations,
    analysisResult.musicality
  );
  
  // Calculate overall score
  const overallScore = calculateOverallScore(categoryScores);
  
  // Identify strengths and growth areas
  const strengths = identifyStrengths(categoryScores, analysisResult.technicalObservations);
  const growthAreas = identifyGrowthAreas(categoryScores, analysisResult.technicalObservations);
  
  return {
    submissionId: analysisResult.submissionId,
    overallScore,
    categoryScores,
    strengths,
    growthAreas,
    variationName,
    generatedAt: new Date()
  };
}

/**
 * Save feedback report to database
 */
export async function saveFeedbackReport(
  report: FeedbackReport,
  pool: any
): Promise<string> {
  const query = `
    INSERT INTO feedback_reports (
      submission_id,
      overall_score,
      category_scores,
      strengths,
      growth_areas,
      generated_at
    ) VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id
  `;
  
  const values = [
    report.submissionId,
    report.overallScore,
    JSON.stringify(report.categoryScores),
    JSON.stringify(report.strengths),
    JSON.stringify(report.growthAreas),
    report.generatedAt
  ];
  
  const result = await pool.query(query, values);
  return result.rows[0].id;
}

export default {
  generateFeedbackReport,
  saveFeedbackReport
};
